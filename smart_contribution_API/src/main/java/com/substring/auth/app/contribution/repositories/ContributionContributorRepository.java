package com.substring.auth.app.contribution.repositories;

import com.substring.auth.app.contribution.entities.ContributionContributor;
import com.substring.auth.app.contribution.entities.ContributionContributorId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.UUID;

public interface ContributionContributorRepository
        extends JpaRepository<ContributionContributor, ContributionContributorId> {

    // Bulk HQL bypasses @SQLDelete, so the soft delete is spelled out.
    @Modifying
    @Query("UPDATE ContributionContributor cc SET cc.deleted = true WHERE cc.contributor.id = :contributorId")
    void softDeleteByContributorId(@Param("contributorId") UUID contributorId);

    // A soft-deleted link keeps its composite key, so re-assigning must revive it instead of inserting.
    @Modifying
    @Query(value = "UPDATE contribution_contributors SET is_deleted = false "
            + "WHERE is_deleted = true AND contribution_id = :contributionId "
            + "AND contributor_id IN (:contributorIds) "
            + "AND contributor_id IN (SELECT contributor_id FROM contributors WHERE is_deleted = false)",
            nativeQuery = true)
    void restoreDeleted(@Param("contributionId") UUID contributionId,
                        @Param("contributorIds") Collection<UUID> contributorIds);
}
