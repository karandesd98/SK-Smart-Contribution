package com.substring.auth.app.contribution.controllers;

import com.substring.auth.app.contribution.payload.*;
import com.substring.auth.app.contribution.services.ContributionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/contributions")
@RequiredArgsConstructor
public class ContributionController {

    private final ContributionService contributionService;

    @PostMapping
    public ResponseEntity<ContributionResponse> create(@Valid @RequestBody ContributionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contributionService.create(request));
    }

    @GetMapping
    public ResponseEntity<List<ContributionResponse>> getAll() {
        return ResponseEntity.ok(contributionService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ContributionResponse> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(contributionService.getById(id));
    }

    @GetMapping("/{id}/details")
    public ResponseEntity<ContributionDetailsResponse> getDetails(@PathVariable UUID id) {
        return ResponseEntity.ok(contributionService.getDetails(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ContributionResponse> update(@PathVariable UUID id,
                                                       @Valid @RequestBody ContributionRequest request) {
        return ResponseEntity.ok(contributionService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        contributionService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/contributors")
    public ResponseEntity<List<ContributorResponse>> getContributors(@PathVariable UUID id) {
        return ResponseEntity.ok(contributionService.getContributors(id));
    }

    @PutMapping("/{id}/contributors")
    public ResponseEntity<ContributionResponse> assignContributors(
            @PathVariable UUID id, @Valid @RequestBody AssignContributorsRequest request) {
        return ResponseEntity.ok(contributionService.assignContributors(id, request.contributorIds()));
    }
}
