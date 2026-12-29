package com.substring.auth.app.entities;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;

/**
 * Soft-delete flag shared by all entities. Each entity adds @SQLDelete (turns delete into an
 * update of this flag) and @SQLRestriction (hides deleted rows from every query).
 */
@Getter
@Setter
@MappedSuperclass
public abstract class BaseEntity {

    @Column(name = "is_deleted", nullable = false)
    @ColumnDefault("false")
    private boolean deleted = false;
}
