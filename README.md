# OPD Mini-Module

This repository contains a small outpatient department application. It has a Spring Boot backend, a MySQL database and an Angular frontend. The application lets clinic staff register patients, book appointments and save consultation notes.

## What you need

Install or use an environment that has:

- Java 17 or later
- Maven 3.6.3 or later
- Node.js 20.19 or later and npm
- MySQL 8, either in Docker or installed on your computer

GitHub Codespaces works well for this project. Create a Codespace from the repository, or clone it in a terminal:

```bash
git clone https://github.com/ahirritik/d24ce177-OPD-Development-Equilym.git
cd d24ce177-OPD-Development-Equilym
```

Run the database, backend and frontend in three separate terminals. Keep all
three terminals open while using the application.

## Start MySQL

In the first terminal, run this command from the repository folder:

```bash
docker run --name opd-mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=opd_db \
  -e MYSQL_USER=opd_user \
  -e MYSQL_PASSWORD=opd_password \
  -v opd-mysql-data:/var/lib/mysql \
  -p 3306:3306 \
  -d mysql:8.4
```

The first start downloads MySQL and may take a few minutes. Wait until it is
ready before starting the backend:

```bash
docker exec opd-mysql mysqladmin ping -h localhost -u root -proot
```

When the command reports that MySQL is alive, continue to the backend step.
The named Docker volume keeps the database records when the container stops.

If you already created the container, do not run the `docker run` command
again. Start the existing container instead:

```bash
docker start opd-mysql
```

Then wait for MySQL to report that it is alive.

If you use a locally installed MySQL server instead of Docker, create a
database named `opd_db` and a user named `opd_user` with password
`opd_password`. The backend connection settings can be changed in
`backend/src/main/resources/application.properties`.

## Start the backend

Open a second terminal at the repository folder and run:

```bash
cd backend
mvn spring-boot:run
```

Wait for Spring Boot to finish starting. The backend uses port 8080 and
connects to MySQL on port 3306. JPA creates or updates the demo tables when
the application starts.

The default database URL, username and password are in
`backend/src/main/resources/application.properties`. You can override them
with the `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` environment variables.

## Start the frontend

Open a third terminal at the repository folder and run:

```bash
cd frontend
npm install
npm start -- --host 0.0.0.0
```

The first `npm install` downloads the frontend packages. When Angular reports
that it is ready, open port 4200. In Codespaces, open the Ports tab and select
port 4200. On your own computer, visit `http://localhost:4200`.

The frontend sends API requests through its development proxy. The proxy
forwards those requests to the backend on port 8080.

## Use the application

Start on the Patients screen. Enter a patient's name, gender, age and phone number, then register the patient. The patient should appear in the directory.Use the search field to find patients by name or phone number.

Open Appointments and choose a patient, appointment date and time, and doctor name. Book the appointment. The schedule initially shows today's appointments. After booking, it shows the date of the appointment. Use the date field to
view appointments on another date. New appointments have the status `BOOKED`.

Select Start consultation for a booked appointment. Enter blood pressure, temperature and short consultation notes, then save the consultation. The appointment changes to `COMPLETED`. The consultation screen shows completed consultations for the selected patient.

The normal data flow is:

```text
Angular screen
  sends a request to the Spring Boot API
Spring Boot controller
  checks the request and calls a service
Service
  applies the workflow and uses a JPA repository
Repository
  reads or writes records in MySQL
Spring Boot API
  returns the result to the Angular screen
```

## If something does not work

If the frontend cannot load patients or appointments, confirm that MySQL, Spring Boot and Angular are all running in their separate terminals. Wait for the backend startup message before refreshing the browser.

If the browser still shows an old version after code changes, refresh the page with `Ctrl+Shift+R`.

If port 4200 or 8080 is already in use, stop the older frontend or backend process before starting another one. Do not start a second MySQL container with the same name; use `docker start opd-mysql` for the existing container.

If the backend reports a database connection error, check that MySQL is ready and that the username, password and database name match the backend settings.

## Build checks

To check the backend build:

```bash
cd backend
mvn -DskipTests package
```

To check the frontend build:

```bash
cd frontend
npm run build
```

The default database credentials are for local demonstration only. Use appropriate secrets and database migrations for a production deployment.
