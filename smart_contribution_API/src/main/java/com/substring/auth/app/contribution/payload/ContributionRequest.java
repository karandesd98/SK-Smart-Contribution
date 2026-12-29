package com.substring.auth.app.contribution.payload;

import com.substring.auth.app.contribution.entities.CollectionMode;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ContributionRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 300, message = "Title must be at most 300 characters")
        String title,

        String description,

        @NotNull(message = "Minimum amount is required")
        @DecimalMin(value = "0.00", message = "Minimum amount must not be negative")
        @Digits(integer = 10, fraction = 2, message = "Minimum amount allows up to 10 digits and 2 decimals")
        BigDecimal minAmount,

        @NotNull(message = "Start date is required")
        LocalDate startDate,

        LocalDate endDate,

        // Frontend defaults to BOTH when not chosen.
        CollectionMode collectionMode
) {
}
