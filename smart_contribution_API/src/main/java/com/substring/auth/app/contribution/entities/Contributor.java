package com.substring.auth.app.contribution.entities;

import com.substring.auth.app.entities.BaseEntity;
import jakarta.persistence.*;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;
import com.substring.auth.app.auth.entities.User;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "contributors")
@SQLDelete(sql = "UPDATE contributors SET is_deleted = true WHERE contributor_id = ?")
@SQLRestriction("is_deleted = false")
public class Contributor extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "contributor_id")
    private UUID id;

    @Column(nullable = false, length = 200)
    private String name;

    // Not a DB unique constraint: soft-deleted rows keep their number. Uniqueness is checked among active rows.
    @Column(nullable = false, length = 10)
    private String phone;

    @Column(length = 300)
    private String email;

    @Column(length = 500)
    private String address;

    // Login account of this contributor.
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
}
