package com.substring.auth.app.contribution.services;

import com.substring.auth.app.contribution.payload.ContributorRequest;
import com.substring.auth.app.contribution.payload.ContributorResponse;

import java.util.List;
import java.util.UUID;

public interface ContributorService {

    ContributorResponse create(ContributorRequest request);

    List<ContributorResponse> getAll();

    ContributorResponse getById(UUID id);

    ContributorResponse update(UUID id, ContributorRequest request);

    void delete(UUID id);
}
