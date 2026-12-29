package com.substring.auth.app.contribution.payload;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ContributorRequest(
        @NotBlank(message = "Name is required")
        @Size(max = 200, message = "Name must be at most 200 characters")
        String name,

        @NotBlank(message = "Phone is required")
        @Pattern(regexp = "[0-9]{10}", message = "Phone must be exactly 10 digits")
        String phone,

        @Email(message = "Email is invalid")
        @Size(max = 300, message = "Email must be at most 300 characters")
        String email,

        @Size(max = 500, message = "Address must be at most 500 characters")
        String address
) {
}
