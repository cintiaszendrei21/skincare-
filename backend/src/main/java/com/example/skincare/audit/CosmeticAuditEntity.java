package com.example.skincare.audit;

import jakarta.persistence.*;

@Entity
@Table(name = "cosmetics_audit")
public class CosmeticAuditEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "cosmetic_id", nullable = false)
    private Long cosmeticId;

    @Column(nullable = false)
    private boolean completed;

    @Column(nullable = false)
    private String date;

    public CosmeticAuditEntity() {}

    public CosmeticAuditEntity(Long cosmeticId, boolean completed, String date) {
        this.cosmeticId = cosmeticId;
        this.completed = completed;
        this.date = date;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getCosmeticId() { return cosmeticId; }
    public void setCosmeticId(Long cosmeticId) { this.cosmeticId = cosmeticId; }

    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
}
