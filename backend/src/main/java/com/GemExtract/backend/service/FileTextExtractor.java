package com.GemExtract.backend.service;

import lombok.RequiredArgsConstructor;
import net.sourceforge.tess4j.TesseractException;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.ImageType;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.tika.Tika;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class FileTextExtractor {

    private final Tika tika = new Tika();
    private final OcrService ocrService; // ✅ use the OCR service, not raw Tesseract

    /** Detect type and extract text (PDF/DOCX/Image/TXT) */
    public String extract(MultipartFile file) throws Exception {
        String filename = file.getOriginalFilename();
        if (filename == null) filename = "upload";

        final String mime = detectMime(file.getBytes(), filename);

        if (mime.contains("pdf") || filename.toLowerCase(Locale.ROOT).endsWith(".pdf")) {
            return fromPdf(file);
        } else if (mime.contains("wordprocessingml") || filename.toLowerCase(Locale.ROOT).endsWith(".docx")) {
            return fromDocx(file);
        } else if (mime.startsWith("image/") ||
                filename.toLowerCase(Locale.ROOT).matches(".*\\.(png|jpe?g|webp|bmp|tiff?)$")) {
            return ocr(imageFrom(file.getBytes()));
        } else if (mime.equals("text/plain") || filename.toLowerCase(Locale.ROOT).endsWith(".txt")) {
            return new String(file.getBytes());
        }
        throw new IllegalArgumentException("Unsupported format: " + filename + " (MIME: " + mime + ")");
    }

    /** PDF: native text (PDFBox). If empty → OCR on pages */
    private String fromPdf(MultipartFile file) throws Exception {
        try (PDDocument doc = PDDocument.load(file.getInputStream())) {
            // 1) Native text
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(doc);
            if (text != null && text.trim().length() > 50) return text; // arbitrary threshold

            // 2) Fallback OCR
            PDFRenderer renderer = new PDFRenderer(doc);
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < doc.getNumberOfPages(); i++) {
                BufferedImage page = renderer.renderImageWithDPI(i, 300, ImageType.RGB);
                sb.append(ocr(page)).append("\n");
            }
            String ocrText = sb.toString().trim();
            if (ocrText.isEmpty()) throw new IllegalStateException("No text detected in PDF.");
            return ocrText;
        }
    }

    /** DOCX: Apache POI */
    private String fromDocx(MultipartFile file) throws Exception {
        try (XWPFDocument doc = new XWPFDocument(file.getInputStream());
             XWPFWordExtractor ex = new XWPFWordExtractor(doc)) {
            return ex.getText() != null ? ex.getText() : "";
        }
    }

    /** OCR on image using the injected OcrService */
    private String ocr(BufferedImage img) throws TesseractException, Exception {
        return ocrService.extractText(img);
    }

    private String detectMime(byte[] bytes, String filename) {
        try {
            String byContent = tika.detect(bytes);
            if (byContent != null && !byContent.isBlank()) return byContent;
        } catch (Exception ignored) {}
        return tika.detect(filename);
    }

    private BufferedImage imageFrom(byte[] bytes) throws Exception {
        try (ByteArrayInputStream in = new ByteArrayInputStream(bytes)) {
            BufferedImage img = ImageIO.read(in);
            if (img == null) throw new IllegalArgumentException("Unreadable image.");
            return img;
        }
    }
}
