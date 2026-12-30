package com.example.skincare.audit;

import org.springframework.stereotype.Service;
import com.example.skincare.cosmetic.CosmeticEntity;
import com.example.skincare.cosmetic.CosmeticRepository;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AuditService {

    private final CosmeticAuditRepository cosmeticAuditRepository;
    private final CosmeticRepository cosmeticRepository;

    public AuditService(CosmeticAuditRepository cosmeticAuditRepository, CosmeticRepository cosmeticRepository) {
        this.cosmeticAuditRepository = cosmeticAuditRepository;
        this.cosmeticRepository = cosmeticRepository;
    }

    public List<DailyAuditStatistic> getDailyAuditStatistics(String from, String to) {
        Map<Long, CosmeticEntity> products = new HashMap<>();
        for (CosmeticEntity product : cosmeticRepository.findAll()) {
            products.put(product.getId(), product);
        }
        List<DailyAuditStatistic> result = new ArrayList<>();
        for (CosmeticAuditEntity audit : getFilteredAuditEntities(from, to, null)) {
            CosmeticEntity product = products.get(audit.getCosmeticId());
            if (product != null) {
                result.add(new DailyAuditStatistic(audit.getDate(), product.getCategory(),
                    product.getName(), product.getPrice() == null ? 0 : product.getPrice(), audit.isCompleted()));
            }
        }
        return result;
    }

    public CosmeticAuditEntity createAudit(Long cosmeticId, boolean completed, String date) {
        CosmeticAuditEntity audit = new CosmeticAuditEntity(cosmeticId, completed, date);
        return cosmeticAuditRepository.save(audit);
    }

    public List<CosmeticAuditEntity> getAllAudits() {
        return cosmeticAuditRepository.findAll();
    }

    public CosmeticAuditEntity updateAuditCompletedState(Long id, CosmeticAuditEntity updatedAudit) {
        CosmeticAuditEntity existing = cosmeticAuditRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Termék nem található ezzel az ID-val: " + id));

        boolean completed = updatedAudit.isCompleted();
        existing.setCompleted(completed);
        CosmeticAuditEntity savedEntity = cosmeticAuditRepository.save(existing);
        return savedEntity;
    }

    public AuditCounts countAudits(List<CosmeticAuditEntity> audits) {
        int completed = 0;
        int notCompleted = 0;

        for (CosmeticAuditEntity audit : audits) {
            if (audit.isCompleted()) {
                completed++;
            } else {
                notCompleted++;
            }
        }

        return new AuditCounts(completed, notCompleted);
    }

    public Map<String, Integer> getAuditStatistics(String from, String to, String date) {
        List<CosmeticAuditEntity> filtered = getFilteredAuditEntities(from, to, date);
        AuditCounts counts = countAudits(filtered);

        Map<String, Integer> result = new HashMap<>();
        result.put("completed", counts.completed);
        result.put("notCompleted", counts.notCompleted);
        result.put("total", counts.completed + counts.notCompleted);
        return result;
    }

    public List<CosmeticAuditEntity> getFilteredAuditEntities(String from, String to, String date) {
        List<CosmeticAuditEntity> filtered = new ArrayList<>();
        List<CosmeticAuditEntity> audits = cosmeticAuditRepository.findAll();

        boolean hasFrom = from != null && !from.isBlank();
        boolean hasTo = to != null && !to.isBlank();
        boolean hasDate = date != null && !date.isBlank();

        for (CosmeticAuditEntity audit : audits) {
            String auditDate = audit.getDate();
            if (auditDate == null || auditDate.isBlank()) {
                continue;
            }

            if (hasFrom && hasTo) {
                if (auditDate.compareTo(from) >= 0 && auditDate.compareTo(to) <= 0) {
                    filtered.add(audit);
                }
            } else if (hasFrom) {
                if (auditDate.compareTo(from) >= 0) {
                    filtered.add(audit);
                }
            } else if (hasTo) {
                if (auditDate.compareTo(to) <= 0) {
                    filtered.add(audit);
                }
            } else if (hasDate) {
                if (auditDate.equals(date)) {
                    filtered.add(audit);
                }
            }
        }
        return filtered;
    }
}
