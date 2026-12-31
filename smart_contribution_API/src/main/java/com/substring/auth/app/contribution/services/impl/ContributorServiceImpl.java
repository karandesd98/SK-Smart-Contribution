package com.substring.auth.app.contribution.services.impl;

import com.substring.auth.app.auth.config.AppConstants;
import com.substring.auth.app.auth.entities.Provider;
import com.substring.auth.app.auth.entities.User;
import com.substring.auth.app.auth.repositories.RefreshTokenRepository;
import com.substring.auth.app.auth.repositories.RoleRepository;
import com.substring.auth.app.auth.repositories.UserRepository;
import com.substring.auth.app.contribution.entities.Contributor;
import com.substring.auth.app.contribution.payload.ContributorRequest;
import com.substring.auth.app.contribution.payload.ContributorResponse;
import com.substring.auth.app.contribution.repositories.ContributionContributorRepository;
import com.substring.auth.app.contribution.repositories.ContributorRepository;
import com.substring.auth.app.contribution.services.ContributorService;
import com.substring.auth.app.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ContributorServiceImpl implements ContributorService {

    private final ContributorRepository contributorRepository;
    private final ContributionContributorRepository assignmentRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public ContributorResponse create(ContributorRequest request) {
        Contributor contributor = new Contributor();
        ContributionMapper.apply(contributor, request);
        assertPhoneAvailable(contributor);
        contributor.setUser(createUser(contributor));
        Contributor saved = contributorRepository.save(contributor);
        log.info("Created contributor {}", saved.getId());
        return ContributionMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ContributorResponse> getAll() {
        return contributorRepository.findAll().stream()
                .sorted(Comparator.comparing(Contributor::getCreatedAt))
                .map(ContributionMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ContributorResponse getById(UUID id) {
        return ContributionMapper.toResponse(find(id));
    }

    @Override
    @Transactional
    public ContributorResponse update(UUID id, ContributorRequest request) {
        Contributor contributor = find(id);
        log.info("Updating contributor {}", id);
        ContributionMapper.apply(contributor, request);
        assertPhoneAvailable(contributor);
        if (contributor.getUser() == null) {
            // Contributors created before login support get their account on first update.
            contributor.setUser(createUser(contributor));
        } else {
            syncUser(contributor);
        }
        return ContributionMapper.toResponse(contributorRepository.save(contributor));
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        Contributor contributor = find(id);
        User user = contributor.getUser();
        assignmentRepository.softDeleteByContributorId(id);
        contributorRepository.delete(contributor);
        contributorRepository.flush();
        if (user != null) {
            refreshTokenRepository.softDeleteByUserId(user.getId());
            // Free the mobile number / login name for reuse by a new contributor.
            user.setEmail("deleted-" + user.getId());
            user.setPhone(null);
            userRepository.save(user);
            userRepository.delete(user);
        }
        log.info("Deleted contributor {}", id);
    }

    private Contributor find(UUID id) {
        return contributorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contributor not found with id: " + id));
    }

    // Mobile number must be unique across contributors and login users.
    private void assertPhoneAvailable(Contributor contributor) {
        String phone = contributor.getPhone();
        UUID ownUserId = contributor.getUser() != null ? contributor.getUser().getId() : null;
        boolean usedByContributor = contributor.getId() == null
                ? contributorRepository.existsByPhone(phone)
                : contributorRepository.existsByPhoneAndIdNot(phone, contributor.getId());
        boolean usedByUser = userRepository.findByEmailOrPhone(phone)
                .filter(u -> !u.getId().equals(ownUserId))
                .isPresent();
        if (usedByContributor || usedByUser) {
            log.warn("Duplicate mobile number rejected (contributor: {}, user: {})", usedByContributor, usedByUser);
            throw new IllegalArgumentException("Mobile number is already registered");
        }
    }

    private User createUser(Contributor contributor) {
        User user = new User();
        // Contributors sign in with mobile number only, so it is also their unique login name.
        user.setEmail(contributor.getPhone());
        user.setPhone(contributor.getPhone());
        user.setName(contributor.getName());
        user.setPassword(passwordEncoder.encode(AppConstants.DEFAULT_CONTRIBUTOR_PASSWORD));
        user.setProvider(Provider.LOCAL);
        roleRepository.findByName("ROLE_" + AppConstants.CONTRIBUTOR_ROLE).ifPresent(user.getRoles()::add);
        return userRepository.save(user);
    }

    private void syncUser(Contributor contributor) {
        User user = contributor.getUser();
        user.setEmail(contributor.getPhone());
        user.setPhone(contributor.getPhone());
        user.setName(contributor.getName());
        userRepository.save(user);
    }
}
