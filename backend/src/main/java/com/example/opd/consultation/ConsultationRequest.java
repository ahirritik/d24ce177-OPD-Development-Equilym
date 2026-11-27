package com.example.opd.consultation;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record ConsultationRequest(
        @NotNull Long appointmentId,
        @NotBlank String bloodPressure,
        @Positive double temperature,
        @NotBlank @Size(max = 1000) String notes) {
}
