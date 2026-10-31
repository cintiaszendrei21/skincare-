package com.example.skincare.cosmetic;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CosmeticService {

    private final CosmeticRepository cosmeticRepository;

    public CosmeticService(CosmeticRepository cosmeticRepository) {
        this.cosmeticRepository = cosmeticRepository;
    }

    public CosmeticEntity createCosmetic(CreateCosmeticDto createDto) {
        // kategória, dátum a DTO-ból
        CosmeticEntity entity = new CosmeticEntity(
            createDto.name(),
            createDto.category(),
            createDto.date()
        );
        return cosmeticRepository.save(entity);
    }

    public List<CosmeticEntity> getAllCosmetics() {
        return cosmeticRepository.findAll();
    }

    public CosmeticEntity updateCosmetic(Long id, CosmeticEntity updatedData) {
        CosmeticEntity existing = cosmeticRepository.findById(id).orElse(null);

        if (existing == null) {
            throw new RuntimeException("Nem található a termék ezzel az ID-val: " + id);
        }

        existing.setName(updatedData.getName());
        existing.setCompleted(updatedData.isCompleted());
        existing.setCategory(updatedData.getCategory()); // Kategória frissítése
        existing.setDate(updatedData.getDate());         // Dátum frissítése

        return cosmeticRepository.save(existing);
    }

    public void deleteCosmetic(Long id) {
        cosmeticRepository.deleteById(id);
    }
}
