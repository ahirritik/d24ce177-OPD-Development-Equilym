package com.example.opd.appointment;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record AppointmentRequest(
        @NotNull Long patientId,
        @NotNull @FutureOrPresent LocalDateTime appointmentDateTime,
        @NotBlank String doctorName) {
}
