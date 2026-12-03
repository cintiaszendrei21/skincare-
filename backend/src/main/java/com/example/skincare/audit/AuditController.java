package com.example.skincare.audit;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

public class AuditController {
    private final AuditService auditService;

    public AuditController(AuditService auditService) {
        this.auditService = auditService;
    }

    @GetMapping("/audits")
    public ResponseEntity<List<CosmeticAuditEntity>> getAllAudits() {
        List<CosmeticAuditEntity> audits = auditService.getAllAudits();
        return ResponseEntity.ok(audits);
    }

    @PostMapping("/audits")
    public ResponseEntity<CosmeticAuditEntity> createAudit(@RequestParam Long cosmeticId, @RequestParam boolean completed, @RequestParam String date) {
        CosmeticAuditEntity savedAudit = auditService.createAudit(cosmeticId, completed, date);
        return new ResponseEntity<>(savedAudit, HttpStatus.CREATED);
    }

    @PutMapping("/audits/{id}")
    public ResponseEntity<CosmeticAuditEntity> updateAudit(@PathVariable Long id, @RequestBody CosmeticAuditEntity updatedAudit) {
        CosmeticAuditEntity updated = auditService.updateAudit(id, updatedAudit);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/statistics/audits")
    public Map<String, Integer> getAuditStatistics(
        @RequestParam(required = false) String from,
        @RequestParam(required = false) String to,
        @RequestParam(required = false) String date) {
        return auditService.getAuditStatistics(from, to, date);
    }
}
