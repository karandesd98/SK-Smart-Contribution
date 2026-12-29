package com.substring.auth.app.auth.config;

public class AppConstants {


    public static final String[] AUTH_PUBLIC_URLS = {
            "/api/v1/auth/**",
            "/v3/api-docs/**",
            "/swagger-ui.html",
            "/swagger-ui/**"
    };

    public static final String[] AUTH_ADMIN_URLS= {
            "/api/v1/users/**",
            "/api/v1/contributions/**",
            "/api/v1/contributors/**"
    };

    public static final String[] AUTH_GUEST_URLS= {

    };

    public static final String ADMIN_ROLE = "ADMIN";
    public static final String GUEST_ROLE = "GUEST";
    public static final String CONTRIBUTOR_ROLE = "CONTRIBUTOR";

    // Initial password for login accounts created for contributors.
    public static final String DEFAULT_CONTRIBUTOR_PASSWORD = "123456";

//    other project-related constants


}
