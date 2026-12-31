package com.substring.auth.app.contribution;

import com.substring.auth.app.auth.config.AppConstants;
import com.substring.auth.app.auth.entities.Provider;
import com.substring.auth.app.auth.entities.Role;
import com.substring.auth.app.auth.entities.User;
import com.substring.auth.app.auth.repositories.RefreshTokenRepository;
import com.substring.auth.app.auth.repositories.RoleRepository;
import com.substring.auth.app.auth.repositories.UserRepository;
import com.substring.auth.app.contribution.entities.Contributor;
import com.substring.auth.app.contribution.payload.ContributorRequest;
import com.substring.auth.app.contribution.payload.ContributorResponse;
import com.substring.auth.app.contribution.repositories.ContributionContributorRepository;
import com.substring.auth.app.contribution.repositories.ContributorRepository;
import com.substring.auth.app.contribution.services.impl.ContributorServiceImpl;
import com.substring.auth.app.exceptions.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ContributorServiceImplTest {

    @Mock
    private ContributorRepository contributorRepository;
    @Mock
    private ContributionContributorRepository assignmentRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private RoleRepository roleRepository;
    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @InjectMocks
    private ContributorServiceImpl service;

    private static ContributorRequest request() {
        return new ContributorRequest("  Asha  ", "9876543210", " a@b.com ", null);
    }

    @Test
    void createTrimsInputAndCreatesLoginAccountWithContributorRole() {
        Role role = Role.builder().name("ROLE_CONTRIBUTOR").build();
        when(contributorRepository.existsByPhone("9876543210")).thenReturn(false);
        when(userRepository.findByEmailOrPhone("9876543210")).thenReturn(Optional.empty());
        when(passwordEncoder.encode(AppConstants.DEFAULT_CONTRIBUTOR_PASSWORD)).thenReturn("hash");
        when(roleRepository.findByName("ROLE_CONTRIBUTOR")).thenReturn(Optional.of(role));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
        when(contributorRepository.save(any(Contributor.class))).thenAnswer(i -> i.getArgument(0));

        ContributorResponse response = service.create(request());

        assertEquals("Asha", response.name());
        assertEquals("9876543210", response.phone());
        assertEquals("a@b.com", response.email());
        assertEquals("", response.address());
        verify(userRepository).save(argThat(u -> u.getEmail().equals("9876543210")
                && u.getProvider() == Provider.LOCAL
                && "hash".equals(u.getPassword())
                && u.getRoles().contains(role)));
    }

    @Test
    void createRejectsPhoneUsedByAnotherContributor() {
        when(contributorRepository.existsByPhone("9876543210")).thenReturn(true);
        when(userRepository.findByEmailOrPhone("9876543210")).thenReturn(Optional.empty());

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () -> service.create(request()));

        assertEquals("Mobile number is already registered", ex.getMessage());
        verify(contributorRepository, never()).save(any());
        verify(userRepository, never()).save(any());
    }

    @Test
    void createRejectsPhoneUsedByLoginUser() {
        when(contributorRepository.existsByPhone("9876543210")).thenReturn(false);
        when(userRepository.findByEmailOrPhone("9876543210"))
                .thenReturn(Optional.of(User.builder().id(UUID.randomUUID()).build()));

        assertThrows(IllegalArgumentException.class, () -> service.create(request()));
        verify(contributorRepository, never()).save(any());
    }

    @Test
    void getAllReturnsContributorsSortedByCreationTime() {
        Contributor newer = Contributor.builder().id(UUID.randomUUID()).name("new")
                .createdAt(Instant.parse("2026-02-01T00:00:00Z")).build();
        Contributor older = Contributor.builder().id(UUID.randomUUID()).name("old")
                .createdAt(Instant.parse("2026-01-01T00:00:00Z")).build();
        when(contributorRepository.findAll()).thenReturn(List.of(newer, older));

        List<ContributorResponse> result = service.getAll();

        assertEquals(List.of("old", "new"), result.stream().map(ContributorResponse::name).toList());
    }

    @Test
    void getByIdReturnsContributor() {
        UUID id = UUID.randomUUID();
        when(contributorRepository.findById(id)).thenReturn(Optional.of(
                Contributor.builder().id(id).name("Asha").createdAt(Instant.now()).build()));

        assertEquals(id, service.getById(id).id());
    }

    @Test
    void getByIdThrowsWhenMissing() {
        UUID id = UUID.randomUUID();
        when(contributorRepository.findById(id)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getById(id));
    }

    @Test
    void updateSyncsExistingLoginAccount() {
        UUID id = UUID.randomUUID();
        User user = User.builder().id(UUID.randomUUID()).email("old").build();
        Contributor existing = Contributor.builder().id(id).name("Old").phone("1111111111").user(user)
                .createdAt(Instant.now()).build();
        when(contributorRepository.findById(id)).thenReturn(Optional.of(existing));
        when(contributorRepository.existsByPhoneAndIdNot("9876543210", id)).thenReturn(false);
        when(userRepository.findByEmailOrPhone("9876543210")).thenReturn(Optional.empty());
        when(contributorRepository.save(existing)).thenReturn(existing);

        ContributorResponse response = service.update(id, request());

        assertEquals("Asha", response.name());
        assertEquals("9876543210", user.getEmail());
        assertEquals("9876543210", user.getPhone());
        verify(userRepository).save(user);
    }

    @Test
    void updateCreatesLoginAccountForLegacyContributor() {
        UUID id = UUID.randomUUID();
        Contributor existing = Contributor.builder().id(id).createdAt(Instant.now()).build();
        when(contributorRepository.findById(id)).thenReturn(Optional.of(existing));
        when(contributorRepository.existsByPhoneAndIdNot("9876543210", id)).thenReturn(false);
        when(userRepository.findByEmailOrPhone("9876543210")).thenReturn(Optional.empty());
        when(roleRepository.findByName("ROLE_CONTRIBUTOR")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
        when(contributorRepository.save(existing)).thenReturn(existing);

        service.update(id, request());

        assertNotNull(existing.getUser());
    }

    @Test
    void updateRejectsPhoneOwnedByAnotherContributor() {
        UUID id = UUID.randomUUID();
        Contributor existing = Contributor.builder().id(id).build();
        when(contributorRepository.findById(id)).thenReturn(Optional.of(existing));
        when(contributorRepository.existsByPhoneAndIdNot("9876543210", id)).thenReturn(true);
        when(userRepository.findByEmailOrPhone("9876543210")).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> service.update(id, request()));
        verify(contributorRepository, never()).save(any());
    }

    @Test
    void updateAllowsPhoneOwnedByOwnLoginUser() {
        UUID id = UUID.randomUUID();
        User user = User.builder().id(UUID.randomUUID()).build();
        Contributor existing = Contributor.builder().id(id).user(user).createdAt(Instant.now()).build();
        when(contributorRepository.findById(id)).thenReturn(Optional.of(existing));
        when(contributorRepository.existsByPhoneAndIdNot("9876543210", id)).thenReturn(false);
        when(userRepository.findByEmailOrPhone("9876543210")).thenReturn(Optional.of(user));
        when(contributorRepository.save(existing)).thenReturn(existing);

        assertDoesNotThrow(() -> service.update(id, request()));
    }

    @Test
    void updateThrowsWhenMissing() {
        UUID id = UUID.randomUUID();
        when(contributorRepository.findById(id)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.update(id, request()));
    }

    @Test
    void deleteSoftDeletesAssignmentsTokensAndFreesLoginName() {
        UUID id = UUID.randomUUID();
        User user = User.builder().id(UUID.randomUUID()).email("9876543210").phone("9876543210").build();
        Contributor contributor = Contributor.builder().id(id).user(user).build();
        when(contributorRepository.findById(id)).thenReturn(Optional.of(contributor));

        service.delete(id);

        verify(assignmentRepository).softDeleteByContributorId(id);
        verify(contributorRepository).delete(contributor);
        verify(contributorRepository).flush();
        verify(refreshTokenRepository).softDeleteByUserId(user.getId());
        verify(userRepository).delete(user);
        assertEquals("deleted-" + user.getId(), user.getEmail());
        assertNull(user.getPhone());
    }

    @Test
    void deleteWithoutLoginUserSkipsUserCleanup() {
        UUID id = UUID.randomUUID();
        Contributor contributor = Contributor.builder().id(id).build();
        when(contributorRepository.findById(id)).thenReturn(Optional.of(contributor));

        service.delete(id);

        verify(contributorRepository).delete(contributor);
        verifyNoInteractions(refreshTokenRepository);
        verify(userRepository, never()).delete(any());
    }

    @Test
    void deleteThrowsWhenMissing() {
        UUID id = UUID.randomUUID();
        when(contributorRepository.findById(id)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.delete(id));
        verify(contributorRepository, never()).delete(any());
    }
}
