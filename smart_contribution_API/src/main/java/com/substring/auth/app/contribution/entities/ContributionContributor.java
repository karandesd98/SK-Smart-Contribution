package com.substring.auth.app.contribution.entities;

import com.substring.auth.app.entities.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import java.time.Instant;

/**
 * Link between a contribution and a contributor. Add any per-assignment columns here.
 * Keeps the composite key (contribution_id, contributor_id) of the former join table.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "contribution_contributors")
@SQLDelete(sql = "UPDATE contribution_contributors SET is_deleted = true WHERE contribution_id = ? AND contributor_id = ?")
@SQLRestriction("is_deleted = false")
public class ContributionContributor extends BaseEntity {

    @EmbeddedId
    private ContributionContributorId id = new ContributionContributorId();

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("contributionId")
    @JoinColumn(name = "contribution_id")
    private Contribution contribution;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("contributorId")
    @JoinColumn(name = "contributor_id")
    private Contributor contributor;

    private Instant assignedAt;

    public ContributionContributor(Contribution contribution, Contributor contributor) {
        this.contribution = contribution;
        this.contributor = contributor;
        this.id = new ContributionContributorId(contribution.getId(), contributor.getId());
    }

    @PrePersist
    protected void onCreate() {
        if (assignedAt == null) assignedAt = Instant.now();
    }
}
