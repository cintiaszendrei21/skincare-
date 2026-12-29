package com.example.skincare.audit;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CosmeticAuditRepository extends JpaRepository<CosmeticAuditEntity, Long> {
    void deleteByCosmeticId(Long cosmeticId);
}
