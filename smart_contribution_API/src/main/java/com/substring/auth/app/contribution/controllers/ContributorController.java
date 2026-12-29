package com.substring.auth.app.contribution.controllers;

import com.substring.auth.app.contribution.payload.ContributorRequest;
import com.substring.auth.app.contribution.payload.ContributorResponse;
import com.substring.auth.app.contribution.services.ContributorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/contributors")
@RequiredArgsConstructor
public class ContributorController {

    private final ContributorService contributorService;

    @PostMapping
    public ResponseEntity<ContributorResponse> create(@Valid @RequestBody ContributorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contributorService.create(request));
    }

    @GetMapping
    public ResponseEntity<List<ContributorResponse>> getAll() {
        return ResponseEntity.ok(contributorService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ContributorResponse> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(contributorService.getById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ContributorResponse> update(@PathVariable UUID id,
                                                      @Valid @RequestBody ContributorRequest request) {
        return ResponseEntity.ok(contributorService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        contributorService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
