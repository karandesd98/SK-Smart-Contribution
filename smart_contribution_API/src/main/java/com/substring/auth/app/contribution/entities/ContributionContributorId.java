package com.substring.auth.app.contribution.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
@Embeddable
public class ContributionContributorId implements Serializable {

    @Column(name = "contribution_id")
    private UUID contributionId;

    @Column(name = "contributor_id")
    private UUID contributorId;
}
