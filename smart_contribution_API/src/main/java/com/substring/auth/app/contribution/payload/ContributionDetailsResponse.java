package com.substring.auth.app.contribution.payload;

import java.math.BigDecimal;
import java.util.List;

public record ContributionDetailsResponse(
        ContributionResponse contribution,
        List<ContributorResponse> contributors,
        BigDecimal totalExpected,
        BigDecimal totalReceived,
        BigDecimal pending
) {
}
