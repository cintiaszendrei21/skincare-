package com.example.skincare.cosmetic;

import jakarta.persistence.*;

@Entity
@Table(name = "cosmetics")
public class CosmeticEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String category;
    private Integer price;
    public Integer getPrice() { return price; }
    public void setPrice(Integer price) { this.price = price; }

    @Column(nullable = false)
    private boolean active = true;

    public CosmeticEntity() {}

    public CosmeticEntity(String name, String category, boolean active, Integer price) {
        this.name = name;
        this.category = category;
        this.active = active;
        this.price = price;
    }


    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
