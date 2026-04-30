import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject, OnInit, PLATFORM_ID,ChangeDetectorRef  } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, timeout } from 'rxjs';
import { ApiService, Bug, BugStatus } from '../../services/api';

@Component({
  selector: 'app-bug-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bug-list.html',
  styleUrl: './bug-list.css'
})
export class BugListComponent implements OnInit {

  bugs: Bug[] = [];
  statuses: BugStatus[] = ['Open', 'In Progress', 'Closed'];
  selectedStatuses: Record<number, string> = {};

  errorMessage = '';
  successMessage = '';
  lastLoadMessage = '';
  isLoading = false;
  updatingBugId: number | null = null;

  constructor(
    private api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  ngOnInit() {
    if (this.isBrowser()) {
      this.loadBugs();
    }
  }

  logout() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('apikey');
    }

    this.router.navigate(['/login']);
  }

  goToCreateBug() {
    this.router.navigate(['/bugs/new']);
  }

  loadBugs() {
    if (!this.isBrowser()) {
      this.isLoading = false;
      return;
    }

    if (!this.getAuthToken()) {
      this.isLoading = false;
      this.errorMessage = 'Login token is missing. Please login again.';
      this.router.navigate(['/login']);
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.lastLoadMessage = '';

    this.api.getBugs().pipe(
      timeout(20000),
      finalize(() => {
        console.log('Finalize hit');
        this.isLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (res) => {
        const bugs = this.normalizeBugResponse(res);
        this.bugs = bugs;
        this.lastLoadMessage = `GET /api/Bug returned ${bugs.length} bug(s).`;
        this.selectedStatuses = bugs.reduce<Record<number, string>>((acc, bug) => {
          acc[bug.bugId] = bug.status;
          return acc;
        }, {});
      },
      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(error, 'Unable to load bugs.');
      }
    });
  }

  updateStatus(bug: Bug) {
    if (!this.isBrowser()) {
      return;
    }

    const status = this.selectedStatuses[bug.bugId];

    if (!status) {
      this.errorMessage = 'Please select a status.';
      return;
    }

    this.updatingBugId = bug.bugId;
    this.errorMessage = '';
    this.successMessage = '';

    this.api.updateBugStatus(bug.bugId, status).pipe(
      timeout(15000),
      finalize(() => {
        this.updatingBugId = null;
      })
    ).subscribe({
      next: (message) => {
        this.successMessage = message || 'Status updated.';
        this.bugs = this.bugs.map((item) => item.bugId === bug.bugId ? { ...item, status } : item);
      },
      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(error, 'Unable to update status.');
      }
    });
  }

  deleteBug(bugId: number) {
    if (!this.isBrowser()) {
      return;
    }

    const confirmDelete = confirm(`Are you sure you want to delete bug ${bugId}?`);
    if (!confirmDelete) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.api.deleteBug(bugId).pipe(
      timeout(10000)
    ).subscribe({
      next: (message) => {
        this.successMessage = message || 'Bug deleted successfully.';

        // remove from UI immediately
        this.bugs = this.bugs.filter(b => b.bugId !== bugId);
      },
      error: (error: unknown) => {
        this.errorMessage = this.getErrorMessage(error, 'Unable to delete bug.');
      }
    });
  }
  private getErrorMessage(error: unknown, fallback: string) {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return `${fallback} API is unreachable, CORS is blocked, or HTTPS certificate is not trusted.`;
      }

      const backendMessage = typeof error.error === 'string' ? error.error : '';
      return backendMessage ? `${fallback} ${backendMessage}` : `${fallback} Status: ${error.status}.`;
    }

    return `${fallback} Request timed out.`;
  }

  private normalizeBugResponse(response: unknown): Bug[] {
    if (Array.isArray(response)) {
      return response;
    }

    if (this.hasValuesArray(response)) {
      return response.$values;
    }

    this.errorMessage = `Unexpected GET /api/Bug response shape: ${JSON.stringify(response)}`;
    return [];
  }

  private hasValuesArray(response: unknown): response is { $values: Bug[] } {
    return typeof response === 'object'
      && response !== null
      && '$values' in response
      && Array.isArray(response.$values);
  }

  private isBrowser() {
    return isPlatformBrowser(this.platformId);
  }

  private getAuthToken() {
    return localStorage.getItem('token') || localStorage.getItem('apikey');
  }
}
