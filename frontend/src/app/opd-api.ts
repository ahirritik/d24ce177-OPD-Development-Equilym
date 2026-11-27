import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Patient {
  id: number;
  name: string;
  gender: string;
  age: number;
  phoneNumber: string;
}

export interface PatientInput {
  name: string;
  gender: string;
  age: number;
  phoneNumber: string;
}

export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  appointmentDateTime: string;
  doctorName: string;
  status: 'BOOKED' | 'COMPLETED';
}

export interface AppointmentInput {
  patientId: number;
  appointmentDateTime: string;
  doctorName: string;
}

export interface ConsultationInput {
  appointmentId: number;
  bloodPressure: string;
  temperature: number;
  notes: string;
}

export interface Consultation {
  id: number;
  appointmentId: number;
  patientId: number;
  patientName: string;
  appointmentDateTime: string;
  doctorName: string;
  bloodPressure: string;
  temperature: number;
  notes: string;
  status: 'COMPLETED';
}

@Injectable({ providedIn: 'root' })
export class OpdApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api';

  patients(query = ''): Observable<Patient[]> {
    const params = query ? new HttpParams().set('q', query) : undefined;
    return this.http.get<Patient[]>(`${this.baseUrl}/patients`, { params });
  }

  registerPatient(input: PatientInput): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, input);
  }

  todayAppointments(date = ''): Observable<Appointment[]> {
    const params = date ? new HttpParams().set('date', date) : undefined;
    return this.http.get<Appointment[]>(`${this.baseUrl}/appointments/today`, { params });
  }

  bookAppointment(input: AppointmentInput): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.baseUrl}/appointments`, input);
  }

  completeConsultation(input: ConsultationInput): Observable<Consultation> {
    return this.http.post<Consultation>(`${this.baseUrl}/consultations`, input);
  }

  patientConsultations(patientId: number): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(
      `${this.baseUrl}/patients/${patientId}/consultations`,
    );
  }
}
