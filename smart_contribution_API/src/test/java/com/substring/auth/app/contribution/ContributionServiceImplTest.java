package com.substring.auth.app.contribution;

import com.substring.auth.app.contribution.entities.CollectionMode;
import com.substring.auth.app.contribution.entities.Contribution;
import com.substring.auth.app.contribution.entities.ContributionContributor;
import com.substring.auth.app.contribution.entities.Contributor;
import com.substring.auth.app.contribution.payload.ContributionDetailsResponse;
import com.substring.auth.app.contribution.payload.ContributionRequest;
import com.substring.auth.app.contribution.repositories.ContributionContributorRepository;
import com.substring.auth.app.contribution.repositories.ContributionRepository;
import com.substring.auth.app.contribution.repositories.ContributorRepository;
import com.substring.auth.app.contribution.services.impl.ContributionServiceImpl;
import com.substring.auth.app.exceptions.ResourceNotFoundException;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ContributionServiceImplTest {

    private final ContributionRepository contributionRepository = mock(ContributionRepository.class);
    private final ContributorRepository contributorRepository = mock(ContributorRepository.class);
    private final ContributionServiceImpl service =
            new ContributionServiceImpl(contributionRepository, contributorRepository,
                    mock(ContributionContributorRepository.class));

    @Test
    void detailsTotalsAreMinAmountTimesAssignedContributors() {
        UUID id = UUID.randomUUID();
        Contribution contribution = Contribution.builder()
                .id(id).title("Diwali").minAmount(new BigDecimal("250.50"))
                .startDate(LocalDate.now()).collectionMode(CollectionMode.BOTH)
                .createdAt(Instant.now()).build();
        for (int i = 0; i < 3; i++) {
            Contributor contributor = Contributor.builder()
                    .id(UUID.randomUUID()).name("c" + i).createdAt(Instant.now()).build();
            contribution.getAssignments().add(new ContributionContributor(contribution, contributor));
        }
        when(contributionRepository.findWithContributorsById(id)).thenReturn(Optional.of(contribution));

        ContributionDetailsResponse details = service.getDetails(id);

        assertEquals(new BigDecimal("751.50"), details.totalExpected());
        assertEquals(BigDecimal.ZERO, details.totalReceived());
        assertEquals(new BigDecimal("751.50"), details.pending());
    }

    @Test
    void endDateBeforeStartDateIsRejected() {
        ContributionRequest request = new ContributionRequest("t", null, BigDecimal.TEN,
                LocalDate.of(2026, 5, 10), LocalDate.of(2026, 5, 1), null);

        assertThrows(IllegalArgumentException.class, () -> service.create(request));
        verify(contributionRepository, never()).save(any());
    }

    @Test
    void createTrimsTitleDefaultsModeAndSaves() {
        ContributionRequest request = new ContributionRequest("  Diwali  ", "d", BigDecimal.TEN,
                LocalDate.of(2026, 5, 1), null, null);
        when(contributionRepository.save(any(Contribution.class))).thenAnswer(i -> i.getArgument(0));

        var response = service.create(request);

        assertEquals("Diwali", response.title());
        assertEquals(CollectionMode.BOTH, response.collectionMode());
    }

    @Test
    void getByIdThrowsWhenMissing() {
        UUID id = UUID.randomUUID();
        when(contributionRepository.findWithContributorsById(id)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getById(id));
    }

    @Test
    void getAllReturnsEmptyListWhenNothingExists() {
        when(contributionRepository.findAll()).thenReturn(List.of());

        assertEquals(0, service.getAll().size());
    }

    @Test
    void updateAppliesChangesAndSaves() {
        UUID id = UUID.randomUUID();
        Contribution existing = Contribution.builder().id(id).title("Old").createdAt(Instant.now()).build();
        when(contributionRepository.findWithContributorsById(id)).thenReturn(Optional.of(existing));
        when(contributionRepository.save(existing)).thenReturn(existing);

        service.update(id, new ContributionRequest("New", null, BigDecimal.ONE,
                LocalDate.of(2026, 5, 1), LocalDate.of(2026, 5, 2), CollectionMode.BOTH));

        assertEquals("New", existing.getTitle());
        assertEquals(BigDecimal.ONE, existing.getMinAmount());
    }

    @Test
    void updateRejectsInvalidDatesWithoutLookup() {
        ContributionRequest request = new ContributionRequest("t", null, BigDecimal.TEN,
                LocalDate.of(2026, 5, 10), LocalDate.of(2026, 5, 1), null);

        assertThrows(IllegalArgumentException.class, () -> service.update(UUID.randomUUID(), request));
        verify(contributionRepository, never()).save(any());
    }

    @Test
    void deleteRemovesExistingContribution() {
        UUID id = UUID.randomUUID();
        Contribution existing = Contribution.builder().id(id).build();
        when(contributionRepository.findWithContributorsById(id)).thenReturn(Optional.of(existing));

        service.delete(id);

        verify(contributionRepository).delete(existing);
    }

    @Test
    void deleteThrowsWhenMissing() {
        UUID id = UUID.randomUUID();
        when(contributionRepository.findWithContributorsById(id)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.delete(id));
        verify(contributionRepository, never()).delete(any());
    }

    @Test
    void assignContributorsThrowsWhenContributionMissing() {
        UUID id = UUID.randomUUID();
        when(contributionRepository.existsById(id)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> service.assignContributors(id, Set.of()));
        verify(contributionRepository, never()).save(any());
    }

    @Test
    void assignContributorsAddsNewAndRemovesStaleAssignments() {
        UUID id = UUID.randomUUID();
        Contributor keep = Contributor.builder().id(UUID.randomUUID()).createdAt(Instant.now()).build();
        Contributor stale = Contributor.builder().id(UUID.randomUUID()).createdAt(Instant.now()).build();
        Contributor added = Contributor.builder().id(UUID.randomUUID()).createdAt(Instant.now()).build();
        Contribution contribution = Contribution.builder().id(id).build();
        contribution.getAssignments().add(new ContributionContributor(contribution, keep));
        contribution.getAssignments().add(new ContributionContributor(contribution, stale));
        Set<UUID> wanted = Set.of(keep.getId(), added.getId());
        when(contributionRepository.existsById(id)).thenReturn(true);
        when(contributionRepository.findWithContributorsById(id)).thenReturn(Optional.of(contribution));
        when(contributorRepository.findAllById(wanted)).thenReturn(List.of(keep, added));
        when(contributionRepository.save(contribution)).thenReturn(contribution);

        service.assignContributors(id, wanted);

        Set<UUID> result = new java.util.HashSet<>();
        contribution.getAssignments().forEach(a -> result.add(a.getContributor().getId()));
        assertEquals(wanted, result);
    }

    @Test
    void assigningUnknownContributorFails() {
        UUID id = UUID.randomUUID();
        when(contributionRepository.existsById(id)).thenReturn(true);
        when(contributionRepository.findWithContributorsById(id))
                .thenReturn(Optional.of(new Contribution()));
        when(contributorRepository.findAllById(any())).thenReturn(List.of());

        assertThrows(ResourceNotFoundException.class,
                () -> service.assignContributors(id, Set.of(UUID.randomUUID())));
    }
}
