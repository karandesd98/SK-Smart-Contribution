package com.substring.auth.app.auth.repositories;

import com.substring.auth.app.auth.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    Optional<User> findByPhone(String phone);
    boolean existsByPhone(String phone);

    // Login identifier is either an email or a mobile number.
    default Optional<User> findByEmailOrPhone(String identifier) {
        return findByEmail(identifier).or(() -> findByPhone(identifier));
    }
}
