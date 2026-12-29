package com.example.skincare.cosmetic;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("api/cosmetics")
public class CosmeticController {

    private final CosmeticService cosmeticService;
    public CosmeticController(CosmeticService cosmeticService) {
        this.cosmeticService = cosmeticService;
    }


// összes termék lekérése a listából
    @GetMapping
    public ResponseEntity<List<CosmeticEntity>> getAllCosmetics() {
        List<CosmeticEntity> cosmetics = cosmeticService.getAllCosmetics();
        return ResponseEntity.ok(cosmetics);
    }


    @PostMapping
    public ResponseEntity<CosmeticEntity> createCosmetic(@Valid @RequestBody CreateCosmeticDto createDto) {
        CosmeticEntity savedCosmetic = cosmeticService.createCosmetic(createDto);
        return new ResponseEntity<>(savedCosmetic, HttpStatus.CREATED);
    }


// termék frissitése ID alapján
    @PutMapping("/{id}")
    public ResponseEntity<CosmeticEntity> updateCosmetic(@PathVariable Long id, @RequestBody CosmeticEntity updatedDto) {
        CosmeticEntity updated = cosmeticService.updateCosmetic(id, updatedDto);
        return ResponseEntity.ok(updated);
    }


    @GetMapping("/active")
    public ResponseEntity<List<CosmeticEntity>> getActiveCosmetics() {
        List<CosmeticEntity> activeCosmetics = cosmeticService.getActiveCosmetics();
        return ResponseEntity.ok(activeCosmetics);
    }


    @GetMapping("/statistics")
    public Map<String, Integer> getCategoryStatistics() {
        return cosmeticService.getCategoryStatistics();
    }
}
