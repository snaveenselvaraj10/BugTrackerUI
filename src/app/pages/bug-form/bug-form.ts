import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, timeout } from 'rxjs';
import { ApiService, BugSeverity, CreateBugRequest } from '../../services/api';

@Component({
  selector: 'app-bug-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bug-form.html',
  styleUrl: './bug-form.css'
})
export class BugForm {

  severities: BugSeverity[] = ['Low', 'Medium', 'High'];
  formModel: CreateBugRequest = {
    title: '',
    description: '',
    severity: 'Medium'
  };

  errorMessage = '';
  successMessage = '';
  isSaving = false;

  constructor(private api: ApiService, private router: Router) {}

  createBug() {
    if (!this.formModel.title.trim() || !this.formModel.description.trim()) {
      this.errorMessage = 'Title and description are required.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api.createBug(this.getPayload()).pipe(
      timeout(15000),
      finalize(() => {
        this.isSaving = false;
      })
    ).subscribe({
      next: (message) => {
        this.successMessage = message || 'Bug created successfully.';
        this.router.navigate(['/bugs']);
      },
      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(error);
      }
    });
  }

  cancel() {
    this.router.navigate(['/bugs']);
  }

  private getPayload(): CreateBugRequest {
    return {
      title: this.formModel.title.trim(),
      description: this.formModel.description.trim(),
      severity: this.formModel.severity
    };
  }

  private getErrorMessage(error: unknown) {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'Unable to create bug. API is unreachable, CORS is blocked, or HTTPS certificate is not trusted.';
      }

      return `Unable to create bug. Status: ${error.status}.`;
    }

    return 'Unable to create bug. Request timed out.';
  }
}
