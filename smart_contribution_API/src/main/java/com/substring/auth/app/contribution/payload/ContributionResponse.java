package com.substring.auth.app.contribution.payload;

import com.substring.auth.app.contribution.entities.CollectionMode;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record ContributionResponse(
        UUID id,
        String title,
        String description,
        BigDecimal minAmount,
        LocalDate startDate,
        LocalDate endDate,
        CollectionMode collectionMode,
        List<UUID> contributorIds,
        int contributorCount,
        Instant createdAt
) {
}
