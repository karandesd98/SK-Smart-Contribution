package com.substring.auth.app.contribution.repositories;

import com.substring.auth.app.contribution.entities.Contribution;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ContributionRepository extends JpaRepository<Contribution, UUID> {

    @Override
    @EntityGraph(attributePaths = "assignments.contributor")
    List<Contribution> findAll();

    @EntityGraph(attributePaths = "assignments.contributor")
    Optional<Contribution> findWithContributorsById(UUID id);
}
