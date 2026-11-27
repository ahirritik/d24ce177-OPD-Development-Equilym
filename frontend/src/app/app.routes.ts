import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'patients',
    loadComponent: () => import('./patient-page').then((page) => page.PatientPage),
  },
  {
    path: 'appointments',
    loadComponent: () => import('./appointment-page').then((page) => page.AppointmentPage),
  },
  {
    path: 'consultation',
    loadComponent: () => import('./consultation-page').then((page) => page.ConsultationPage),
  },
  { path: '', pathMatch: 'full', redirectTo: 'patients' },
  { path: '**', redirectTo: 'patients' }
];
