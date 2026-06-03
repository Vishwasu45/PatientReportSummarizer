package com.prs.controller;

import com.prs.dto.PatientDTO;
import com.prs.model.Patient;
import com.prs.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientRepository patientRepository;

    @GetMapping
    public List<Patient> getAll() {
        return patientRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Patient> getById(@PathVariable Long id) {
        return patientRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Patient create(@RequestBody PatientDTO dto) {
        Patient patient = new Patient();
        patient.setName(dto.getName());
        patient.setPatientId(dto.getPatientId());
        patient.setDateOfBirth(dto.getDateOfBirth());
        return patientRepository.save(patient);
    }
}
