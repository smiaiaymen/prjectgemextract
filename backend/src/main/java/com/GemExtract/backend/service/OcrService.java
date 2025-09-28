package com.GemExtract.backend.service;

import lombok.RequiredArgsConstructor;
import net.sourceforge.tess4j.Tesseract;
import org.springframework.stereotype.Service;

import java.awt.image.BufferedImage;
import java.io.File;

@Service
@RequiredArgsConstructor
public class OcrService {

    private final Tesseract tesseract;

    public String extractText(File file) throws Exception {
        return tesseract.doOCR(file);
    }

    public String extractText(BufferedImage image) throws Exception {
        return tesseract.doOCR(image);
    }
}

