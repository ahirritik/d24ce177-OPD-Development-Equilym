# Code and Functional Flow

## What the module does

This OPD mini-module supports the basic clinic visit:

1. Register a patient with name, gender, age and phone number.
2. Find patients by name or phone number and select one for a visit.
3. Book a dated appointment with a doctor. New appointments have `BOOKED` status.
4. Record blood pressure, temperature and short notes for a booked appointment.
5. Save the consultation, mark that appointment `COMPLETED`, and view the patient's completed visit history.

## Angular screen flow

The navigation in `frontend/src/app/app.html` opens three lazily loaded routed
screens. `app.routes.ts` imports a screen only when its route is opened, keeping
the initial application download smaller:

- **Patients** — `patient-page.ts` submits a registration and reloads the directory. A successful registration clears the search filter so the new patient remains visible.
- **Appointments** — `appointment-page.ts` loads patients for the booking selector, books a visit and reloads the schedule for the booked date. The schedule defaults to the user's local date and has a date selector for other days.
- **Consultation** — `consultation-page.ts` receives the chosen appointment and patient from the route, submits vitals and notes, then reloads the completed history.

`opd-api.ts` is the single Angular HTTP client for the REST endpoints. `proxy.conf.json` forwards `/api` requests from the Angular dev server to Spring Boot.
After asynchronous HTTP callbacks update component state, the screens call
`ChangeDetectorRef.markForCheck()` so the latest patients, schedule and history
are rendered promptly with Angular's zoneless change detection. During a
directory refresh, existing rows remain visible instead of being replaced by
a loading message.

## Backend request flow

```text
Angular screen
  -> OpdApi HTTP request
  -> REST Controller (validates request body)
  -> Service (workflow rules and transaction)
  -> Spring Data JPA Repository
  -> MySQL
```

### Patient registration/search

`PatientController` accepts `POST /api/patients` and `GET /api/patients?q=...`.
`PatientService` trims input, stores the patient, and chooses either the full
directory or the repository's case-insensitive name/phone search.

### Appointment booking/list

`AppointmentController` accepts `POST /api/appointments` and
`GET /api/appointments/today?date=YYYY-MM-DD`. The date parameter is optional;
without it the backend uses its current date. The UI sends its selected local
date, so the booking and displayed schedule use the same calendar day.
`AppointmentService` checks the patient exists, creates the appointment with
`BOOKED` status, and retrieves visits in the requested day's time range.
The appointment repository fetches each visit's patient in the same query so
listing many visits does not trigger a separate patient lookup per row.

### Consultation completion/history

`ConsultationController` accepts `POST /api/consultations` and
`GET /api/patients/{patientId}/consultations`.
`ConsultationService` rejects missing or already-completed appointments, saves
the consultation and changes the appointment status within one transaction.
The history query only returns consultations whose appointment is `COMPLETED`.
Its repository fetches appointment and patient data together to avoid extra
database round trips while rendering the history.

## Loading performance

The first page loads only its own screen code; Angular downloads other screens
on navigation. The appointment and consultation history queries fetch their
related patient/appointment records in one database query instead of issuing
one extra query for each displayed row. Patient lists still return all records
to preserve the requested full directory behavior.

## Data relationships

```text
Patient 1 ---- many Appointments 1 ---- 0..1 Consultation
```

An appointment belongs to one patient. A consultation belongs to one
appointment, and the database enforces at most one consultation per appointment.

## Demo walkthrough

1. Register a patient, then confirm the patient appears in the directory.
2. Book an appointment for that patient. Today's schedule is selected initially;
   if a different date is booked, the schedule switches to that date.
3. Select **Start consultation**, enter the vitals and notes, and save.
4. Confirm the appointment status is `COMPLETED` and the saved visit appears in
   the completed history for that patient.
