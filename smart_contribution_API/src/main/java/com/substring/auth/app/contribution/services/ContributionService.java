package com.substring.auth.app.contribution.services;

import com.substring.auth.app.contribution.payload.*;

import java.util.List;
import java.util.Set;
import java.util.UUID;

public interface ContributionService {

    ContributionResponse create(ContributionRequest request);

    List<ContributionResponse> getAll();

    ContributionResponse getById(UUID id);

    ContributionDetailsResponse getDetails(UUID id);

    ContributionResponse update(UUID id, ContributionRequest request);

    void delete(UUID id);

    List<ContributorResponse> getContributors(UUID id);

    ContributionResponse assignContributors(UUID id, Set<UUID> contributorIds);
}
