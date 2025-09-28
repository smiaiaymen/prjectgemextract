package com.GemExtract.backend.controller;

import com.GemExtract.backend.entity.Offre;
import com.GemExtract.backend.service.OffreService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/offres")
@RequiredArgsConstructor
public class OffreController {
    private final OffreService service;

    @PostMapping
    public ResponseEntity<Offre> create(@RequestBody Offre offre) {
        return ResponseEntity.ok(service.save(offre));
    }

    @GetMapping(produces = "application/json")
    public ResponseEntity<List<Offre>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }
}
