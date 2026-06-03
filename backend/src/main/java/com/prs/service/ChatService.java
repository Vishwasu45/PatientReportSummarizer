package com.prs.service;

import com.prs.model.Report;
import com.prs.repository.ReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ReportRepository reportRepository;
    private final AiService aiService;

    public String chat(Long patientId, String question) {
        List<Report> reports = reportRepository.findByPatientIdOrderByCreatedAtDesc(patientId);

        String context = reports.stream()
                .filter(r -> r.getSummary() != null && !r.getSummary().isBlank())
                .map(r -> "Report: " + r.getFileName() + "\nSummary: " + r.getSummary())
                .collect(Collectors.joining("\n\n---\n\n"));

        if (context.isBlank()) {
            context = reports.stream()
                    .filter(r -> r.getExtractedText() != null && !r.getExtractedText().isBlank())
                    .map(r -> "Report: " + r.getFileName() + "\nContent: " + r.getExtractedText())
                    .collect(Collectors.joining("\n\n---\n\n"));
        }

        if (context.isBlank()) {
            return "No reports with extracted text or summaries found for this patient.";
        }

        return aiService.chat(context, question);
    }
}
