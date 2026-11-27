package com.example.opd.consultation;

import com.example.opd.appointment.AppointmentStatus;

import java.time.LocalDateTime;

public record ConsultationResponse(
        Long id,
        Long appointmentId,
        Long patientId,
        String patientName,
        LocalDateTime appointmentDateTime,
        String doctorName,
        String bloodPressure,
        double temperature,
        String notes,
        AppointmentStatus status) {

    public static ConsultationResponse from(Consultation consultation) {
        var appointment = consultation.getAppointment();
        return new ConsultationResponse(
                consultation.getId(),
                appointment.getId(),
                appointment.getPatient().getId(),
                appointment.getPatient().getName(),
                appointment.getAppointmentDateTime(),
                appointment.getDoctorName(),
                consultation.getBloodPressure(),
                consultation.getTemperature(),
                consultation.getNotes(),
                appointment.getStatus());
    }
}
