import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Appointment, OpdApi, Patient } from './opd-api';

@Component({
  selector: 'app-appointment-page',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './appointment-page.html',
  styleUrl: './appointment-page.css',
})
export class AppointmentPage implements OnInit {
  private readonly api = inject(OpdApi);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly form = this.formBuilder.nonNullable.group({
    patientId: [0, [Validators.required, Validators.min(1)]],
    appointmentDateTime: [this.localDateTime(), Validators.required],
    doctorName: ['', Validators.required],
  });
  patients: Patient[] = [];
  appointments: Appointment[] = [];
  scheduleDate = this.localDate();
  errorMessage = '';
  successMessage = '';

  get localToday(): string {
    return this.localDate();
  }

  ngOnInit(): void {
    this.api.patients().subscribe({
      next: (patients) => {
        this.patients = patients;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not load patients. Make sure the backend is running.';
        this.changeDetector.markForCheck();
      },
    });
    this.loadAppointments();
  }

  book(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    const input = this.form.getRawValue();
    this.api.bookAppointment(input).subscribe({
      next: (appointment) => {
        this.successMessage = `Appointment booked for ${appointment.patientName}.`;
        this.scheduleDate = input.appointmentDateTime.slice(0, 10);
        this.form.controls.doctorName.reset('');
        this.loadAppointments(this.scheduleDate);
      },
      error: () => {
        this.errorMessage = 'Could not book appointment. Select a patient and check the date and time.';
        this.changeDetector.markForCheck();
      },
    });
  }

  startConsultation(appointment: Appointment): void {
    void this.router.navigate(['/consultation'], {
      queryParams: {
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        date: appointment.appointmentDateTime.slice(0, 10),
      },
    });
  }

  changeScheduleDate(event: Event): void {
    this.scheduleDate = (event.target as HTMLInputElement).value;
    this.loadAppointments(this.scheduleDate);
  }

  private loadAppointments(date = this.scheduleDate): void {
    this.api.todayAppointments(date).subscribe({
      next: (appointments) => {
        this.appointments = appointments;
        this.errorMessage = '';
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not load appointments. Make sure the backend is running.';
        this.changeDetector.markForCheck();
      },
    });
  }

  private localDateTime(): string {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 15, 0, 0);
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }

  private localDate(): string {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }
}
