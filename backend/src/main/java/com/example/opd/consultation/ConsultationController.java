package com.example.opd.consultation;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ConsultationController {

    private final ConsultationService consultationService;

    public ConsultationController(ConsultationService consultationService) {
        this.consultationService = consultationService;
    }

    @PostMapping("/consultations")
    public ConsultationResponse complete(@Valid @RequestBody ConsultationRequest request) {
        return consultationService.complete(request);
    }

    @GetMapping("/patients/{patientId}/consultations")
    public List<ConsultationResponse> forPatient(@PathVariable Long patientId) {
        return consultationService.forPatient(patientId);
    }
}
