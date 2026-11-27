# Technology Flow

## Technologies and responsibilities

| Layer | Technology | Responsibility |
| --- | --- | --- |
| User interface | Angular standalone components, lazy Router routes, Reactive Forms, zoneless change detection | Patient, appointment and consultation screens; input validation and user feedback |
| Browser-to-API client | Angular `HttpClient` | Sends and receives JSON for the OPD screens |
| Local development proxy | Angular CLI dev server and `frontend/proxy.conf.json` | Forwards `/api` requests on port 4200 to Spring Boot on port 8080 |
| API | Spring Boot Web / Spring MVC | Exposes REST controllers and JSON endpoints |
| Validation | Jakarta Bean Validation | Validates required fields, ages, temperatures and appointment date/time |
| Business logic | Spring service classes and transactions | Patient search, booking, consultation completion and history rules |
| Persistence | Spring Data JPA and Hibernate | Maps Java entities to database tables and implements repository queries |
| Database | MySQL | Stores patients, appointments and consultations |

## Request and data flow

```text
Browser (Angular :4200)
  -> HttpClient GET/POST /api/...
  -> Angular dev proxy
  -> Spring Boot REST controller (:8080)
  -> Service + transaction
  -> Spring Data repository / Hibernate
  -> MySQL (:3306)

MySQL JSON result <- controller <- HttpClient <- Angular screen
```

The API accepts JSON request bodies and returns JSON responses. Angular uses a
same-origin `/api` URL; the development proxy avoids hard-coding a Codespaces
forwarded host in browser code. Spring CORS also permits `http://localhost:4200`
for local development when calling the API directly.

## Source layout

```text
backend/
  src/main/java/com/example/opd/
    patient/        Patient entity, repository, service, controller, request
    appointment/    Appointment entity, status, repository, service, controller, DTOs
    consultation/   Consultation entity, repository, service, controller, DTOs
    config/         CORS configuration
  src/main/resources/application.properties

frontend/
  src/app/
    patient-page.*         Patient registration and directory
    appointment-page.*     Booking and date-filtered schedule
    consultation-page.*    Visit form and completed history
    opd-api.ts              Shared HTTP API client and frontend data types
    app.routes.ts           Screen routes
  proxy.conf.json
```

## Ports and startup order

1. **MySQL — 3306:** start the database container and wait for its health check.
2. **Spring Boot — 8080:** run `cd backend && mvn spring-boot:run`; it reads
   `application.properties` and creates/updates the demo schema with JPA.
3. **Angular — 4200:** run `cd frontend && npm install && npm start -- --host 0.0.0.0`;
   open the forwarded port 4200 in Codespaces.

The backend datasource URL, username and password can be overridden with
`DB_URL`, `DB_USERNAME` and `DB_PASSWORD`. `spring.jpa.hibernate.ddl-auto=update`
is convenient for this demo; a production deployment should use controlled
database migrations and production-grade secrets and access controls.

## Loading performance

Angular route-level lazy loading keeps the first page bundle limited to the
screen the user opens; other screen code is fetched when navigating to it.
Angular's zoneless change detection is notified with
`ChangeDetectorRef.markForCheck()` when HTTP responses update screen state;
this makes loaded patient details render instead of leaving the UI in its
initial loading state.
Spring Data JPA entity graphs fetch appointment/patient relationships along
with their parent rows for schedule and consultation-history queries, avoiding
an additional database query per row. The patient directory intentionally
continues to load all patients because the mini-module's requirement is to list
all patients.
