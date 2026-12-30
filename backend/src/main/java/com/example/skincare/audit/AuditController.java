package com.example.skincare.audit;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("api/audits")
public class AuditController {
    private final AuditService auditService;

    public AuditController(AuditService auditService) {
        this.auditService = auditService;
    }

    @GetMapping
    public ResponseEntity<List<CosmeticAuditEntity>> getAllAudits() {
        List<CosmeticAuditEntity> audits = auditService.getAllAudits();
        return ResponseEntity.ok(audits);
    }

    @PostMapping
    public ResponseEntity<CosmeticAuditEntity> createAudit(@RequestParam Long cosmeticId, @RequestParam boolean completed, @RequestParam String date) {
        CosmeticAuditEntity savedAudit = auditService.createAudit(cosmeticId, completed, date);
        return new ResponseEntity<>(savedAudit, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CosmeticAuditEntity> updateAudit(@PathVariable Long id, @RequestBody CosmeticAuditEntity updatedAudit) {
        CosmeticAuditEntity updated = auditService.updateAuditCompletedState(id, updatedAudit);
        return ResponseEntity.ok(updated);
    }

    @GetMapping(value = "/statistics", params = "daily!=true")
    public Map<String, Integer> getAuditStatistics(
        @RequestParam(required = false) String from,
        @RequestParam(required = false) String to,
        @RequestParam(required = false) String date) {
        return auditService.getAuditStatistics(from, to, date);
    }

    @GetMapping(value = "/statistics", params = "daily=true")
    public List<DailyAuditStatistic> getDailyAuditStatistics(
        @RequestParam(required = false) String from,
        @RequestParam String to) {
        return auditService.getDailyAuditStatistics(from, to);
    }
}
