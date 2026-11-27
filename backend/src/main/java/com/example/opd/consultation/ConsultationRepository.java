package com.example.opd.consultation;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ConsultationRepository extends JpaRepository<Consultation, Long> {
    @EntityGraph(attributePaths = {"appointment", "appointment.patient"})
    List<Consultation> findByAppointmentPatientIdAndAppointmentStatusOrderByAppointmentAppointmentDateTimeDesc(
            Long patientId, com.example.opd.appointment.AppointmentStatus status);

    boolean existsByAppointmentId(Long appointmentId);
}
