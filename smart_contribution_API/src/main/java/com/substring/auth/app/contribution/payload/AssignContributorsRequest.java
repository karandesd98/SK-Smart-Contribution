package com.substring.auth.app.contribution.payload;

import jakarta.validation.constraints.NotNull;

import java.util.Set;
import java.util.UUID;

public record AssignContributorsRequest(
        @NotNull(message = "contributorIds is required")
        Set<UUID> contributorIds
) {
}
