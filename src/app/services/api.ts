import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

export type BugStatus = 'Open' | 'In Progress' | 'Closed';
export type BugSeverity = 'Low' | 'Medium' | 'High';

export interface LoginRequest {
  email: string;
}

export interface LoginResponse {
  token: string;
}

export interface Bug {
  bugId: number;
  title: string;
  description: string;
  severity: BugSeverity | string;
  status: BugStatus | string;
  assignedTo: string | null;
}

export interface CreateBugRequest {
  title: string;
  description: string;
  severity: BugSeverity;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  baseUrl = 'https://localhost:7130/api';

  constructor(private http: HttpClient) {}

  login(data: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.baseUrl}/Auth/login`, data);
  }

  createBug(data: CreateBugRequest) {
    return this.http.post(`${this.baseUrl}/Bug`, data, {
      headers: this.getAuthHeaders(),
      responseType: 'text'
    });
  }

  getBugs() {
    return this.http.get<unknown>(`${this.baseUrl}/Bug`, {
      headers: this.getJsonHeaders(),
      params: { _: Date.now() }
    });
  }

  updateBugStatus(bugId: number, status: string) {
    return this.http.put(`${this.baseUrl}/Bug/status`, null ,{
      headers: this.getAuthHeaders(),
      params: { bugId, status },
      responseType: 'text'
    });
  }

   deleteBug(bugId: number) {
    return this.http.delete(`${this.baseUrl}/Bug/${bugId}`, {
      headers: this.getAuthHeaders(),
      responseType: 'text'
    });
  }

  getOpenBugCount(userId: number) {
    return this.http.get<number>(`${this.baseUrl}/Bug/open-count`, {
      headers: this.getAuthHeaders(),
      params: { userId }
    });
  }

  private getAuthHeaders() {
    const token = typeof localStorage === 'undefined'
      ? null
      : localStorage.getItem('token') || localStorage.getItem('apikey');

    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }

  private getJsonHeaders() {
    return this.getAuthHeaders()
      .set('Accept', 'application/json')
      .set('Cache-Control', 'no-cache')
      .set('Pragma', 'no-cache');
  }
}
