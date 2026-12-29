package com.substring.auth.app.contribution.services.impl;

import com.substring.auth.app.contribution.entities.CollectionMode;
import com.substring.auth.app.contribution.entities.Contribution;
import com.substring.auth.app.contribution.entities.Contributor;
import com.substring.auth.app.contribution.payload.ContributionRequest;
import com.substring.auth.app.contribution.payload.ContributionResponse;
import com.substring.auth.app.contribution.payload.ContributorRequest;
import com.substring.auth.app.contribution.payload.ContributorResponse;

import java.util.List;

final class ContributionMapper {

    private ContributionMapper() {
    }

    static ContributionResponse toResponse(Contribution c) {
        List<Contributor> contributors = c.getContributors();
        return new ContributionResponse(
                c.getId(), c.getTitle(), c.getDescription(), c.getMinAmount(),
                c.getStartDate(), c.getEndDate(), c.getCollectionMode(),
                contributors.stream().map(Contributor::getId).toList(),
                contributors.size(), c.getCreatedAt());
    }

    static void apply(Contribution c, ContributionRequest r) {
        c.setTitle(r.title().trim());
        c.setDescription(r.description());
        c.setMinAmount(r.minAmount());
        c.setStartDate(r.startDate());
        c.setEndDate(r.endDate());
        c.setCollectionMode(r.collectionMode() != null ? r.collectionMode() : CollectionMode.BOTH);
    }

    static ContributorResponse toResponse(Contributor c) {
        return new ContributorResponse(
                c.getId(), c.getName(), c.getPhone(), c.getEmail(), c.getAddress(), c.getCreatedAt());
    }

    static void apply(Contributor c, ContributorRequest r) {
        c.setName(r.name().trim());
        c.setPhone(r.phone());
        c.setEmail(r.email() == null ? "" : r.email().trim());
        c.setAddress(r.address() == null ? "" : r.address().trim());
    }
}
