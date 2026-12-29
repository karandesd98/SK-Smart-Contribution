package com.substring.auth.app.contribution.repositories;

import com.substring.auth.app.contribution.entities.Contributor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ContributorRepository extends JpaRepository<Contributor, UUID> {

    boolean existsByPhone(String phone);

    boolean existsByPhoneAndIdNot(String phone, UUID id);
}
