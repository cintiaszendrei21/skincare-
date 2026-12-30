package com.example.skincare.audit;

import com.example.skincare.cosmetic.CosmeticEntity;
import com.example.skincare.cosmetic.CosmeticRepository;
import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuditServiceTest {
    @Test
    void dailyStatisticsUseCurrentProductDataAndKeepBothStatusesWithinRange() {
        var audits = mock(CosmeticAuditRepository.class);
        var products = mock(CosmeticRepository.class);
        var product = mock(CosmeticEntity.class);
        when(product.getId()).thenReturn(1L);
        when(product.getName()).thenReturn("Cream");
        when(product.getCategory()).thenReturn("nappali");
        when(product.getPrice()).thenReturn(1200);
        when(products.findAll()).thenReturn(List.of(product));
        when(audits.findAll()).thenReturn(List.of(
            new CosmeticAuditEntity(1L, true, "2026-12-28"),
            new CosmeticAuditEntity(1L, false, "2026-12-29"),
            new CosmeticAuditEntity(1L, true, "2026-12-30"),
            new CosmeticAuditEntity(99L, true, "2026-12-29")
        ));
        var result = new AuditService(audits, products).getDailyAuditStatistics("2026-12-28", "2026-12-29");
        assertEquals(List.of(
            new DailyAuditStatistic("2026-12-28", "nappali", "Cream", 1200, true),
            new DailyAuditStatistic("2026-12-29", "nappali", "Cream", 1200, false)
        ), result);
    }
}
