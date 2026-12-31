package com.substring.auth.app.contribution.services.impl;

import com.substring.auth.app.contribution.entities.Contribution;
import com.substring.auth.app.contribution.entities.ContributionContributor;
import com.substring.auth.app.contribution.entities.Contributor;
import com.substring.auth.app.contribution.payload.ContributionDetailsResponse;
import com.substring.auth.app.contribution.payload.ContributionRequest;
import com.substring.auth.app.contribution.payload.ContributionResponse;
import com.substring.auth.app.contribution.payload.ContributorResponse;
import com.substring.auth.app.contribution.repositories.ContributionContributorRepository;
import com.substring.auth.app.contribution.repositories.ContributionRepository;
import com.substring.auth.app.contribution.repositories.ContributorRepository;
import com.substring.auth.app.contribution.services.ContributionService;
import com.substring.auth.app.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ContributionServiceImpl implements ContributionService {

    private final ContributionRepository contributionRepository;
    private final ContributorRepository contributorRepository;
    private final ContributionContributorRepository assignmentRepository;

    @Override
    @Transactional
    public ContributionResponse create(ContributionRequest request) {
        validateDates(request);
        Contribution contribution = new Contribution();
        ContributionMapper.apply(contribution, request);
        Contribution saved = contributionRepository.save(contribution);
        log.info("Created contribution {}", saved.getId());
        return ContributionMapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ContributionResponse> getAll() {
        return contributionRepository.findAll().stream()
                .sorted(Comparator.comparing(Contribution::getCreatedAt))
                .map(ContributionMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ContributionResponse getById(UUID id) {
        return ContributionMapper.toResponse(find(id));
    }

    @Override
    @Transactional(readOnly = true)
    public ContributionDetailsResponse getDetails(UUID id) {
        Contribution contribution = find(id);
        // Mirrors the frontend ContributionDetails screen; payments are not implemented, so received is 0.
        BigDecimal totalExpected = contribution.getMinAmount()
                .multiply(BigDecimal.valueOf(contribution.getContributors().size()));
        BigDecimal totalReceived = BigDecimal.ZERO;
        BigDecimal pending = totalExpected.subtract(totalReceived).max(BigDecimal.ZERO);
        return new ContributionDetailsResponse(
                ContributionMapper.toResponse(contribution),
                toContributorResponses(contribution),
                totalExpected, totalReceived, pending);
    }

    @Override
    @Transactional
    public ContributionResponse update(UUID id, ContributionRequest request) {
        validateDates(request);
        Contribution contribution = find(id);
        ContributionMapper.apply(contribution, request);
        log.info("Updating contribution {}", id);
        return ContributionMapper.toResponse(contributionRepository.save(contribution));
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        contributionRepository.delete(find(id));
        log.info("Deleted contribution {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ContributorResponse> getContributors(UUID id) {
        return toContributorResponses(find(id));
    }

    @Override
    @Transactional
    public ContributionResponse assignContributors(UUID id, Set<UUID> contributorIds) {
        if (!contributionRepository.existsById(id)) {
            throw new ResourceNotFoundException("Contribution not found with id: " + id);
        }
        // Must run before the contribution is loaded so revived links are part of its assignments.
        if (!contributorIds.isEmpty()) {
            assignmentRepository.restoreDeleted(id, contributorIds);
        }
        Contribution contribution = find(id);
        List<Contributor> found = contributorRepository.findAllById(contributorIds);
        Set<UUID> missing = new HashSet<>(contributorIds);
        found.forEach(c -> missing.remove(c.getId()));
        if (!missing.isEmpty()) {
            log.warn("Assigning to contribution {} failed, missing contributors: {}", id, missing);
            throw new ResourceNotFoundException("Contributors not found with ids: " + missing);
        }
        // Keep existing assignments (and their extra columns); only remove and add the difference.
        contribution.getAssignments().removeIf(a -> !contributorIds.contains(a.getContributor().getId()));
        Set<UUID> alreadyAssigned = contribution.getAssignments().stream()
                .map(a -> a.getContributor().getId())
                .collect(Collectors.toSet());
        found.stream()
                .filter(c -> !alreadyAssigned.contains(c.getId()))
                .forEach(c -> contribution.getAssignments().add(new ContributionContributor(contribution, c)));
        log.info("Assigned {} contributor(s) to contribution {}", contributorIds.size(), id);
        return ContributionMapper.toResponse(contributionRepository.save(contribution));
    }

    private Contribution find(UUID id) {
        return contributionRepository.findWithContributorsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contribution not found with id: " + id));
    }

    private List<ContributorResponse> toContributorResponses(Contribution contribution) {
        return contribution.getContributors().stream()
                .sorted(Comparator.comparing(Contributor::getCreatedAt))
                .map(ContributionMapper::toResponse)
                .toList();
    }

    private void validateDates(ContributionRequest request) {
        if (request.endDate() != null && request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException("End date must not be before start date");
        }
    }
}
