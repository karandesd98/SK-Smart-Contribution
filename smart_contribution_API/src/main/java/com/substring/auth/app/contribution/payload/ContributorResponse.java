package com.substring.auth.app.contribution.payload;

import java.time.Instant;
import java.util.UUID;

public record ContributorResponse(
        UUID id,
        String name,
        String phone,
        String email,
        String address,
        Instant createdAt
) {
}
