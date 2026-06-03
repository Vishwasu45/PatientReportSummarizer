package com.prs.service;

import com.prs.model.Patient;
import com.prs.model.Report;
import com.prs.repository.PatientRepository;
import com.prs.repository.ReportRepository;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ReportRepository reportRepository;
    private final PatientRepository patientRepository;
    private final OcrService ocrService;
    private final AiService aiService;

    private static final int THUMB_WIDTH = 200;
    private static final int THUMB_HEIGHT = 260;

    public Report uploadReport(Long patientId, MultipartFile file) throws IOException {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Report report = new Report();
        report.setPatient(patient);
        report.setFileName(file.getOriginalFilename());
        report.setContentType(file.getContentType());
        report.setFileData(file.getBytes());
        report.setThumbnailData(generateThumbnail(file.getBytes(), file.getContentType()));
        report.setExtractedText(ocrService.extractText(file.getBytes(), file.getContentType()));

        return reportRepository.save(report);
    }

    public List<Report> getReportsForPatient(Long patientId) {
        return reportRepository.findByPatientIdOrderByCreatedAtDesc(patientId);
    }

    public Report getReport(Long reportId) {
        return reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found"));
    }

    public Report generateSummary(Long reportId) {
        Report report = getReport(reportId);
        if (report.getExtractedText() == null || report.getExtractedText().isBlank()) {
            throw new RuntimeException("No text extracted from report");
        }
        String summary = aiService.generateSummary(report.getExtractedText());
        report.setSummary(summary);
        return reportRepository.save(report);
    }

    private byte[] generateThumbnail(byte[] fileData, String contentType) {
        try {
            BufferedImage image;
            if ("application/pdf".equals(contentType)) {
                try (PDDocument doc = Loader.loadPDF(fileData)) {
                    PDFRenderer renderer = new PDFRenderer(doc);
                    image = renderer.renderImageWithDPI(0, 72);
                }
            } else {
                image = ImageIO.read(new ByteArrayInputStream(fileData));
            }

            if (image == null) return null;

            BufferedImage thumb = new BufferedImage(THUMB_WIDTH, THUMB_HEIGHT, BufferedImage.TYPE_INT_RGB);
            Graphics2D g2d = thumb.createGraphics();
            g2d.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
            g2d.setColor(Color.WHITE);
            g2d.fillRect(0, 0, THUMB_WIDTH, THUMB_HEIGHT);
            g2d.drawImage(image, 0, 0, THUMB_WIDTH, THUMB_HEIGHT, null);
            g2d.dispose();

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(thumb, "png", baos);
            return baos.toByteArray();
        } catch (IOException e) {
            return null;
        }
    }
}
