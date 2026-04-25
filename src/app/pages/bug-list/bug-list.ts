import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiService, Bug, BugPriority, BugStatus, CreateBugRequest, UpdateBugRequest } from '../../services/api';

@Component({
  selector: 'app-bug-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bug-list.html',
  styleUrl: './bug-list.css'
})
export class BugListComponent implements OnInit {

  bugs: Bug[] = [];
  priorities: BugPriority[] = ['Low', 'Medium', 'High'];
  statuses: BugStatus[] = ['Open', 'In Progress', 'Closed'];

  formModel: CreateBugRequest & { status: BugStatus } = this.getEmptyForm();
  editingBugId: number | null = null;

  errorMessage = '';
  successMessage = '';
  isLoading = false;
  isSaving = false;
  deletingBugId: number | null = null;

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit() {
    this.loadBugs();
  }

  get isEditing() {
    return this.editingBugId !== null;
  }

  logout() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('token');
    }

    this.router.navigate(['/login']);
  }

  loadBugs() {
    this.isLoading = true;
    this.errorMessage = '';

    this.api.getBugs().pipe(
      finalize(() => {
        this.isLoading = false;
      })
    ).subscribe({
      next: (res) => {
        this.bugs = res;
      },
      error: () => {
        this.errorMessage = 'Unable to load bugs.';
      }
    });
  }

  saveBug() {
    if (!this.formModel.title.trim() || !this.formModel.description.trim()) {
      this.errorMessage = 'Title and description are required.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request$ = this.isEditing
      ? this.api.updateBug(this.editingBugId as number, this.getUpdatePayload())
      : this.api.createBug(this.getCreatePayload());

    request$.pipe(
      finalize(() => {
        this.isSaving = false;
      })
    ).subscribe({
      next: () => {
        this.successMessage = this.isEditing ? 'Bug updated successfully.' : 'Bug created successfully.';
        this.resetForm();
        this.loadBugs();
      },
      error: () => {
        this.errorMessage = this.isEditing ? 'Unable to update bug.' : 'Unable to create bug.';
      }
    });
  }

  editBug(bug: Bug) {
    this.editingBugId = bug.id;
    this.errorMessage = '';
    this.successMessage = '';
    this.formModel = {
      title: bug.title,
      description: bug.description,
      priority: bug.priority,
      status: bug.status
    };
  }

  cancelEdit() {
    this.resetForm();
  }

  deleteBug(bug: Bug) {
    const confirmed = typeof confirm === 'undefined' || confirm(`Delete bug #${bug.id}?`);

    if (!confirmed) {
      return;
    }

    this.deletingBugId = bug.id;
    this.errorMessage = '';
    this.successMessage = '';

    this.api.deleteBug(bug.id).pipe(
      finalize(() => {
        this.deletingBugId = null;
      })
    ).subscribe({
      next: () => {
        this.successMessage = 'Bug deleted successfully.';
        if (this.editingBugId === bug.id) {
          this.resetForm();
        }
        this.loadBugs();
      },
      error: () => {
        this.errorMessage = 'Unable to delete bug.';
      }
    });
  }

  formatDate(value: string) {
    if (!value) {
      return '-';
    }

    return new Date(value).toLocaleString();
  }

  private getCreatePayload(): CreateBugRequest {
    return {
      title: this.formModel.title.trim(),
      description: this.formModel.description.trim(),
      priority: this.formModel.priority
    };
  }

  private getUpdatePayload(): UpdateBugRequest {
    return {
      ...this.getCreatePayload(),
      status: this.formModel.status
    };
  }

  private resetForm() {
    this.editingBugId = null;
    this.formModel = this.getEmptyForm();
  }

  private getEmptyForm(): CreateBugRequest & { status: BugStatus } {
    return {
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Open'
    };
  }
}
