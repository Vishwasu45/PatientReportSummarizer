package com.prs.controller;

import com.prs.dto.ReportDTO;
import com.prs.model.Report;
import com.prs.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @PostMapping("/patients/{patientId}/reports")
    public ReportDTO upload(@PathVariable Long patientId, @RequestParam("file") MultipartFile file) throws IOException {
        return toDto(reportService.uploadReport(patientId, file));
    }

    @GetMapping("/patients/{patientId}/reports")
    public List<ReportDTO> getReports(@PathVariable Long patientId) {
        return reportService.getReportsForPatient(patientId).stream().map(this::toDto).toList();
    }

    @GetMapping("/reports/{id}/file")
    public ResponseEntity<byte[]> getFile(@PathVariable Long id) {
        Report report = reportService.getReport(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, report.getContentType())
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + report.getFileName() + "\"")
                .body(report.getFileData());
    }

    @GetMapping("/reports/{id}/thumbnail")
    public ResponseEntity<byte[]> getThumbnail(@PathVariable Long id) {
        Report report = reportService.getReport(id);
        if (report.getThumbnailData() == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .body(report.getThumbnailData());
    }

    @GetMapping("/reports/{id}/info")
    public ReportDTO getInfo(@PathVariable Long id) {
        return toDto(reportService.getReport(id));
    }

    @PostMapping("/reports/{id}/summarize")
    public ReportDTO summarize(@PathVariable Long id) {
        return toDto(reportService.generateSummary(id));
    }

    private ReportDTO toDto(Report report) {
        ReportDTO dto = new ReportDTO();
        dto.setId(report.getId());
        dto.setFileName(report.getFileName());
        dto.setContentType(report.getContentType());
        dto.setSummary(report.getSummary());
        dto.setExtractedText(report.getExtractedText());
        dto.setCreatedAt(report.getCreatedAt());
        return dto;
    }
}
