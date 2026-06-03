package com.prs.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class PatientDTO {
    private String name;
    private String patientId;
    private LocalDate dateOfBirth;
}
