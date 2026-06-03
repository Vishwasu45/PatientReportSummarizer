package com.prs.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ReportDTO {
    private Long id;
    private String fileName;
    private String contentType;
    private String summary;
    private String extractedText;
    private LocalDateTime createdAt;
}
