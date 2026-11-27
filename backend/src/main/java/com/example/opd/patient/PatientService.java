package com.example.opd.patient;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Transactional
    public Patient create(PatientRequest request) {
        Patient patient = new Patient(
                request.name().trim(),
                request.gender(),
                request.age(),
                request.phoneNumber().trim());
        return patientRepository.save(patient);
    }

    @Transactional(readOnly = true)
    public List<Patient> search(String query) {
        if (query == null || query.isBlank()) {
            return patientRepository.findAll();
        }
        String value = query.trim();
        return patientRepository.findByNameContainingIgnoreCaseOrPhoneNumberContaining(value, value);
    }
}
