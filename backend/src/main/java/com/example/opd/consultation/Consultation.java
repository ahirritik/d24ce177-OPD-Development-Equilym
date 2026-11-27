package com.example.opd.consultation;

import com.example.opd.appointment.Appointment;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "consultations")
public class Consultation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "appointment_id", nullable = false, unique = true)
    private Appointment appointment;

    @Column(nullable = false)
    private String bloodPressure;

    @Column(nullable = false)
    private double temperature;

    @Column(nullable = false, length = 1000)
    private String notes;

    protected Consultation() {
    }

    public Consultation(Appointment appointment, String bloodPressure, double temperature, String notes) {
        this.appointment = appointment;
        this.bloodPressure = bloodPressure;
        this.temperature = temperature;
        this.notes = notes;
    }

    public Long getId() {
        return id;
    }

    public Appointment getAppointment() {
        return appointment;
    }

    public String getBloodPressure() {
        return bloodPressure;
    }

    public double getTemperature() {
        return temperature;
    }

    public String getNotes() {
        return notes;
    }
}
