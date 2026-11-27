import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Patient, OpdApi } from './opd-api';

@Component({
  selector: 'app-patient-page',
  imports: [ReactiveFormsModule],
  templateUrl: './patient-page.html',
  styleUrl: './patient-page.css',
})
export class PatientPage implements OnInit {
  private readonly api = inject(OpdApi);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly formBuilder = inject(FormBuilder);

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    gender: ['', Validators.required],
    age: [0, [Validators.required, Validators.min(0)]],
    phoneNumber: ['', Validators.required],
  });
  patients: Patient[] = [];
  searchTerm = '';
  errorMessage = '';
  successMessage = '';
  loading = false;

  ngOnInit(): void {
    this.loadPatients();
  }

  search(): void {
    this.loadPatients(this.searchTerm.trim());
  }

  updateSearch(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
  }

  register(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.api.registerPatient(this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset({ name: '', gender: '', age: 0, phoneNumber: '' });
        this.searchTerm = '';
        this.successMessage = 'Patient registered.';
        this.loadPatients();
      },
      error: () => {
        this.errorMessage = 'Could not register patient. Check the API connection and form.';
        this.changeDetector.markForCheck();
      },
    });
  }

  private loadPatients(query = ''): void {
    this.loading = true;
    this.api.patients(query).subscribe({
      next: (patients) => {
        this.patients = patients;
        this.loading = false;
        this.errorMessage = '';
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Could not load patients. Make sure the backend is running.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
