package com.GemExtract.backend.config;

import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OcrConfig {

    @Value("${ocr.tessdata.path}")
    private String tessDataPath;

    @Bean
    public Tesseract tesseract() {
        Tesseract tesseract = new Tesseract();
        tesseract.setDatapath(tessDataPath); // chemin vers tessdata
        tesseract.setLanguage("eng+fra"); // ajoute les langues nécessaires
        return tesseract;
    }
}
