package com.prs.service;

import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;

@Service
public class OcrService {

    public String extractText(byte[] fileData, String contentType) {
        if (contentType.equals("application/pdf")) {
            return extractFromPdf(fileData);
        } else if (contentType.startsWith("image/")) {
            return extractFromImage(fileData);
        }
        return "";
    }

    private String extractFromPdf(byte[] fileData) {
        try (PDDocument doc = Loader.loadPDF(fileData)) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(doc);
            if (text.trim().isEmpty()) {
                return ocrFromPdfImages(doc);
            }
            return text;
        } catch (IOException e) {
            throw new RuntimeException("Failed to extract text from PDF", e);
        }
    }

    private String ocrFromPdfImages(PDDocument doc) {
        try {
            var renderer = new org.apache.pdfbox.rendering.PDFRenderer(doc);
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < doc.getNumberOfPages(); i++) {
                BufferedImage image = renderer.renderImageWithDPI(i, 300);
                sb.append(ocrImage(image));
                sb.append("\n");
            }
            return sb.toString();
        } catch (IOException e) {
            throw new RuntimeException("Failed to OCR PDF images", e);
        }
    }

    private String extractFromImage(byte[] fileData) {
        try {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(fileData));
            return ocrImage(image);
        } catch (IOException e) {
            throw new RuntimeException("Failed to read image for OCR", e);
        }
    }

    private String ocrImage(BufferedImage image) {
        Tesseract tesseract = new Tesseract();
        tesseract.setDatapath("/opt/homebrew/share/tessdata");
        tesseract.setLanguage("eng");
        try {
            return tesseract.doOCR(image);
        } catch (TesseractException e) {
            throw new RuntimeException("OCR failed", e);
        }
    }
}
