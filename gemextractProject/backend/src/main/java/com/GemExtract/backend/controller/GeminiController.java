package com.GemExtract.backend.controller;

import com.GemExtract.backend.entity.Offre;
import com.GemExtract.backend.repository.OffreRepository;
import com.GemExtract.backend.service.FileTextExtractor;
import com.GemExtract.backend.service.GeminiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/gemini")
@RequiredArgsConstructor
public class GeminiController {

    private final GeminiService geminiService;
    private final FileTextExtractor fileTextExtractor;
    private final OffreRepository offreRepository;

    @PostMapping("/extract")
    public ResponseEntity<Map<String, Object>> extract(@RequestBody Map<String, String> request) {
        String text = request.get("text");
        if (text == null || text.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Le champ 'text' est requis"));
        }
        Map<String, Object> result = geminiService.extractInternshipDetails(text);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/extract-and-save")
    public ResponseEntity<?> extractAndSave(@RequestBody Map<String, String> request) {
        String text = request.get("text");
        if (text == null || text.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Le champ 'text' est requis"));
        }

        Map<String, Object> data = geminiService.extractInternshipDetails(text);

        Offre offre = new Offre();
        offre.setTitre((String) data.get("titre"));
        offre.setEntreprise((String) data.get("entreprise"));
        offre.setLieu((String) data.get("lieu"));
        offre.setType((String) data.get("type"));
        offre.setSalaire((String) data.get("salaire"));
        offre.setDescription((String) data.get("description"));
        offre.setSource((String) data.get("source"));
        offre.setUrl((String) data.getOrDefault("url", "N/A"));

        offre.setTypeContrat((String) data.get("type_contrat"));
        offre.setLienOriginal((String) data.getOrDefault("lien_original", "N/A"));

        if (data.get("technologie") instanceof List<?> techList) {
            offre.setTechnologie(String.join(",", techList.stream().map(Object::toString).toList()));
        } else {
            offre.setTechnologie("N/A");
        }

        offre.setDateExtraction(LocalDate.now());

        Offre saved = offreRepository.save(offre);
        return ResponseEntity.ok(saved);
    }

    @PostMapping(value = "/extract-file", consumes = "multipart/form-data")
    public ResponseEntity<?> extractFile(@RequestParam("file") MultipartFile file) {
        try {
            String text = fileTextExtractor.extract(file);
            if (text == null || text.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Aucun texte détecté dans le document."));
            }
            Map<String, Object> result = geminiService.extractInternshipDetails(text);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.unprocessableEntity().body(Map.of("error", ex.getMessage()));
        } catch (Exception ex) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Erreur lors de l’extraction: " + ex.getMessage()));
        }
    }

    @PostMapping(value = "/extract-files", consumes = "multipart/form-data")
    public ResponseEntity<?> extractFiles(@RequestPart("files") MultipartFile[] files) {
        if (files == null || files.length == 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Aucun fichier fourni"));
        }
        if (files.length > 10) {
            return ResponseEntity.badRequest().body(Map.of("error", "Trop de fichiers (max 10)"));
        }

        Arrays.sort(files, Comparator.comparing(MultipartFile::getOriginalFilename,
                Comparator.nullsLast(String::compareToIgnoreCase)));

        List<String> blocks = new ArrayList<>();
        List<String> sources = new ArrayList<>();
        for (MultipartFile f : files) {
            String name = Optional.ofNullable(f.getOriginalFilename()).orElse("file");
            try {
                String text = fileTextExtractor.extract(f);
                if (text != null && !text.isBlank()) {
                    blocks.add("### SOURCE: " + name + "\n" + text);
                    sources.add(name);
                }
            } catch (Exception e) {
            }
        }

        if (blocks.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Impossible d’extraire du texte"));
        }

        String combined = String.join("\n\n-----\n\n", blocks);

        String instruction = "Les textes suivants appartiennent à UNE SEULE offre de stage/emploi, " +
                "éparpillés sur plusieurs fichiers (images/PDF). " +
                "Agrège toutes les informations et renvoie un JSON UNIQUE avec les clefs exactes : " +
                "{titre, description, entreprise, lieu, salaire, type_contrat, type, source, url, lien_original, technologie[], date_extraction}. "
                +
                "Ne fabrique pas d'information si absente. Si un champ n'est pas trouvé, omets-le. " +
                "Choisis la valeur la plus complète en cas de doublon. " +
                "Réponds **UNIQUEMENT** par un JSON valide, sans texte additionnel.";

        Map<String, Object> result = geminiService.extractFromCombinedContext(instruction, combined);
        result.put("sources", sources);
        result.putIfAbsent("date_extraction", LocalDate.now().toString());

        return ResponseEntity.ok(result);
    }
}