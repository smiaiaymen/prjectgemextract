package com.GemExtract.backend.service;

import com.GemExtract.backend.entity.Offre;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class GeminiService {

    private final WebClient.Builder webClientBuilder;
    private final OffreService offreService;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    public Map<String, Object> extractInternshipDetails(String input) {
        if (input.startsWith("http://") || input.startsWith("https://")) {
            return extractFromUrl(input);
        } else {
            return extractFromText(input);
        }
    }

    public Map<String, Object> extractFromUrl(String url) {
        try {
            String mainText = fetchWithJsoup(url);
            if (mainText == null || mainText.isBlank()) {
                throw new RuntimeException("Contenu vide (site dynamique/JS ?)");
            }

            String prompt = buildPromptForUrl(url, mainText);
            Map<String, Object> extracted = sendToGemini(prompt);

            extracted.putIfAbsent("url", url);
            extracted.putIfAbsent("lien_original", url);
            extracted.put("date_extraction", LocalDate.now().toString());

            saveJsonToDb(extracted);

            return extracted;
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de l'extraction depuis l'URL : " + url + "\n" + e.getMessage(), e);
        }
    }

    public Map<String, Object> extractFromText(String text) {
        try {
            String prompt = """
                    From the following internship description, extract and summarize the following fields in valid JSON:
                    - titre
                    - description
                    - entreprise
                    - lieu
                    - salaire (if missing, use "Non précisé")
                    - type_contrat
                    - type
                    - source
                    - url
                    - lien_original
                    - technologie (array of strings)

                    Return ONLY valid JSON. Do not add any explanation.

                    Description in max 100 character:
                    """ + text;

            Map<String, Object> extracted = sendToGemini(prompt);
            extracted.put("date_extraction", LocalDate.now().toString());

            saveJsonToDb(extracted);

            return extracted;
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de l'extraction depuis le texte : " + e.getMessage(), e);
        }
    }

    public Map<String, Object> extractFromCombinedContext(String instruction, String combinedText) {
        try {
            String prompt = instruction + "\n\n-----\nCONTEXTE:\n" + combinedText;
            Map<String, Object> extracted = sendToGemini(prompt);
            extracted.putIfAbsent("date_extraction", LocalDate.now().toString());

            saveJsonToDb(extracted);

            return extracted;
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de l'extraction multi-fichiers : " + e.getMessage(), e);
        }
    }

    private String fetchWithJsoup(String url) throws Exception {
        Document doc = Jsoup.connect(url)
                .userAgent("Mozilla/5.0")
                .referrer("https://www.google.com/")
                .timeout(15000)
                .ignoreContentType(true)
                .followRedirects(true)
                .get();

        doc.select("script,style,noscript,svg,footer,header,nav,iframe").remove();

        String main = doc.select("main, article, #main, .main, .content, .post, .entry, .job, .job-details").text();
        if (main == null || main.isBlank()) {
            main = doc.body() != null ? doc.body().text() : doc.text();
        }

        if (main != null && main.length() > 30000)
            main = main.substring(0, 30000);

        return main;
    }

    private String buildPromptForUrl(String url, String text) {
        return """
                Analyse la description d'offre ci-dessous et renvoie STRICTEMENT un JSON valide avec les clés :
                {
                  "titre": string,
                  "description": string,
                  "entreprise": string,
                  "lieu": string,
                  "salaire": string,
                  "type_contrat": string,
                  "type": string,
                  "source": string,
                  "url": string,
                  "lien_original": string,
                  "technologie": string[]
                }
                Règles:
                - Réponds UNIQUEMENT par un JSON (sans texte autour).
                - "source" = nom du site si identifiable.
                - "url" et "lien_original" = "%s".
                - Omettre les champs introuvables (pas de null).
                - "technologie" = tableau de mots clés techniques.
                - "description" = max 100 caractères.

                CONTENU:
                """.formatted(url) + text;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> sendToGemini(String prompt) throws Exception {
        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)))));

        String response = webClientBuilder.build()
                .post()
                .uri("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key="
                        + geminiApiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        ObjectMapper mapper = new ObjectMapper();
        Map<?, ?> map = mapper.readValue(response, Map.class);
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) map.get("candidates");
        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, String>> parts = (List<Map<String, String>>) content.get("parts");

        String txt = parts.get(0).get("text");

        String raw = txt.replaceAll("(?s).*?(\\{)", "{").replaceAll("}(?s).*", "}");
        System.out.println("RAW JSON: " + raw); // debug

        return mapper.readValue(raw, Map.class);
    }

    private void saveJsonToDb(Map<String, Object> data) {
        try {
            Offre offre = new Offre();
            offre.setTitre((String) data.get("titre"));
            offre.setDescription((String) data.get("description"));
            offre.setEntreprise((String) data.get("entreprise"));
            offre.setLieu((String) data.get("lieu"));
            offre.setSalaire((String) data.get("salaire"));
            offre.setType((String) data.get("type"));
            offre.setSource((String) data.get("source"));
            offre.setUrl((String) data.getOrDefault("url", "N/A"));
            offre.setTypeContrat((String) data.get("type_contrat"));
            offre.setLienOriginal((String) data.getOrDefault("lien_original", "N/A"));

            String dateStr = (String) data.get("date_extraction");
            if (dateStr != null) {
                offre.setDateExtraction(LocalDate.parse(dateStr));
            }

            if (data.get("technologie") instanceof List<?> techList) {
                String csv = String.join(",", techList.stream().map(Object::toString).toList());
                offre.setTechnologie(csv.isEmpty() ? "N/A" : csv);
            } else {
                offre.setTechnologie("N/A");
            }

            offreService.save(offre);
        } catch (Exception e) {
            throw new RuntimeException("Erreur lors de l'enregistrement de l'offre: " + e.getMessage(), e);
        }
    }
}