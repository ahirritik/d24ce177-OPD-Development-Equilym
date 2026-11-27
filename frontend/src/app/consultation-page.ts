import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Appointment, Consultation, OpdApi, Patient } from './opd-api';

@Component({
  selector: 'app-consultation-page',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './consultation-page.html',
  styleUrl: './consultation-page.css',
})
export class ConsultationPage implements OnInit {
  private readonly api = inject(OpdApi);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  readonly form = this.formBuilder.nonNullable.group({
    appointmentId: [0, [Validators.required, Validators.min(1)]],
    bloodPressure: ['', Validators.required],
    temperature: [37, [Validators.required, Validators.min(0.1)]],
    notes: ['', [Validators.required, Validators.maxLength(1000)]],
  });
  appointments: Appointment[] = [];
  patients: Patient[] = [];
  consultations: Consultation[] = [];
  selectedPatientId = 0;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.api.patients().subscribe({
      next: (patients) => {
        this.patients = patients;
        const patientId = Number(this.route.snapshot.queryParamMap.get('patientId'));
        if (patientId && patients.some((patient) => patient.id === patientId)) {
          this.selectedPatientId = patientId;
          this.loadConsultations(patientId);
        }
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not load patients. Make sure the backend is running.';
        this.changeDetector.markForCheck();
      },
    });

    const appointmentDate = this.route.snapshot.queryParamMap.get('date') ?? this.localDate();
    this.api.todayAppointments(appointmentDate).subscribe({
      next: (appointments) => {
        this.appointments = appointments;
        const appointmentId = Number(this.route.snapshot.queryParamMap.get('appointmentId'));
        if (appointmentId && appointments.some((appointment) => appointment.id === appointmentId)) {
          this.form.controls.appointmentId.setValue(appointmentId);
          const appointment = appointments.find((item) => item.id === appointmentId);
          if (appointment) {
            this.selectedPatientId = appointment.patientId;
            this.loadConsultations(appointment.patientId);
          }
        }
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = "Could not load today's appointments. Make sure the backend is running.";
        this.changeDetector.markForCheck();
      },
    });
  }

  selectAppointment(): void {
    const appointmentId = this.form.controls.appointmentId.value;
    const appointment = this.appointments.find((item) => item.id === appointmentId);
    this.selectedPatientId = appointment?.patientId ?? 0;
    this.consultations = [];
    if (this.selectedPatientId) {
      this.loadConsultations(this.selectedPatientId);
    }
  }

  selectPatient(patientId: number): void {
    this.selectedPatientId = patientId;
    this.loadConsultations(patientId);
  }

  updateSelectedPatient(event: Event): void {
    const patientId = Number((event.target as HTMLSelectElement).value);
    this.selectPatient(patientId);
  }

  complete(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.api.completeConsultation(this.form.getRawValue()).subscribe({
      next: () => {
        this.successMessage = 'Consultation saved and appointment marked completed.';
        this.form.controls.bloodPressure.reset('');
        this.form.controls.temperature.reset(37);
        this.form.controls.notes.reset('');
        this.form.controls.appointmentId.reset(0);
        this.loadAppointments();
        if (this.selectedPatientId) {
          this.loadConsultations(this.selectedPatientId);
        }
      },
      error: () => {
        this.errorMessage = 'Could not save consultation. The appointment may already be completed.';
        this.changeDetector.markForCheck();
      },
    });
  }

  private loadConsultations(patientId: number): void {
    this.api.patientConsultations(patientId).subscribe({
      next: (consultations) => {
        this.consultations = consultations;
        this.errorMessage = '';
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not load completed consultations for this patient.';
        this.changeDetector.markForCheck();
      },
    });
  }

  private loadAppointments(): void {
    const appointmentDate = this.route.snapshot.queryParamMap.get('date') ?? this.localDate();
    this.api.todayAppointments(appointmentDate).subscribe({
      next: (appointments) => {
        this.appointments = appointments;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = "Could not load today's appointments. Make sure the backend is running.";
        this.changeDetector.markForCheck();
      },
    });
  }

  private localDate(): string {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }
}
