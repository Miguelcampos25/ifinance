package com.ifinance.api.permission;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PermissionRepository extends JpaRepository<Permission, Long> {

    Optional<Permission> findByDescription(String description);

    List<Permission> findByDescriptionIn(Collection<String> descriptions);
}
