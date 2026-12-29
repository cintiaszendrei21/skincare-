package com.example.skincare.cosmetic;

import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CosmeticService {

    private final CosmeticRepository cosmeticRepository;

    public CosmeticService(CosmeticRepository cosmeticRepository) {
        this.cosmeticRepository = cosmeticRepository;
    }

    public CosmeticEntity createCosmetic(CreateCosmeticDto createDto) {
        CosmeticEntity entity = new CosmeticEntity(
            createDto.name(),
            createDto.category(),
            true,
            createDto.price()
        );
        return cosmeticRepository.save(entity);
    }

    public List<CosmeticEntity> getAllCosmetics() {
        return cosmeticRepository.findAll();
    }

    public List<CosmeticEntity> getActiveCosmetics() {
        return cosmeticRepository.findAll().stream()
            .filter(CosmeticEntity::isActive)
            .toList();
    }

    public CosmeticEntity updateCosmetic(Long id, CosmeticEntity updatedData) {
        CosmeticEntity existing = cosmeticRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Nem található a termék ezzel az ID-val: " + id));

        existing.setName(updatedData.getName());
        existing.setCategory(updatedData.getCategory());
        existing.setActive(updatedData.isActive());
        existing.setPrice(updatedData.getPrice());

        return cosmeticRepository.save(existing);
    }

    public Map<String, Integer> getCategoryStatistics() {
        List<CosmeticEntity> allCosmetics = cosmeticRepository.findAll();

        Map<String, Integer> categorySums = new HashMap<>();
        categorySums.put("nappali", 0);
        categorySums.put("smink", 0);
        categorySums.put("esti", 0);

        for (CosmeticEntity item : allCosmetics) {
            if (item.isActive() && item.getPrice() != null) {
                String cat = item.getCategory();
                if (categorySums.containsKey(cat)) {
                    categorySums.put(cat, categorySums.get(cat) + item.getPrice());
                }
            }
        }
        return categorySums;
    }
}
