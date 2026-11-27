package com.example.opd.patient;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record PatientRequest(
        @NotBlank String name,
        @NotBlank String gender,
        @Min(0) int age,
        @NotBlank String phoneNumber) {
}
