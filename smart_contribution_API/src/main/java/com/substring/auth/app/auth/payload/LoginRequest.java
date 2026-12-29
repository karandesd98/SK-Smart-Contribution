package com.substring.auth.app.auth.payload;

import com.fasterxml.jackson.annotation.JsonAlias;

// "email" carries either an email address or a mobile number.
public record LoginRequest(
        @JsonAlias({"identifier", "phone"})
        String email,
        String password
) {
}
