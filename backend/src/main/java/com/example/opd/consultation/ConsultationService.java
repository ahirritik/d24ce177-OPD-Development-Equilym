package com.example.opd.consultation;

import com.example.opd.appointment.Appointment;
import com.example.opd.appointment.AppointmentRepository;
import com.example.opd.appointment.AppointmentStatus;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ConsultationService {

    private final ConsultationRepository consultationRepository;
    private final AppointmentRepository appointmentRepository;

    public ConsultationService(
            ConsultationRepository consultationRepository,
            AppointmentRepository appointmentRepository) {
        this.consultationRepository = consultationRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @Transactional
    public ConsultationResponse complete(ConsultationRequest request) {
        Appointment appointment = appointmentRepository.findById(request.appointmentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
        if (appointment.getStatus() == AppointmentStatus.COMPLETED
                || consultationRepository.existsByAppointmentId(appointment.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Appointment is already completed");
        }

        Consultation consultation = new Consultation(
                appointment,
                request.bloodPressure().trim(),
                request.temperature(),
                request.notes().trim());
        appointment.complete();
        return ConsultationResponse.from(consultationRepository.save(consultation));
    }

    @Transactional(readOnly = true)
    public List<ConsultationResponse> forPatient(Long patientId) {
        return consultationRepository
                .findByAppointmentPatientIdAndAppointmentStatusOrderByAppointmentAppointmentDateTimeDesc(
                        patientId, AppointmentStatus.COMPLETED)
                .stream()
                .map(ConsultationResponse::from)
                .toList();
    }
}
