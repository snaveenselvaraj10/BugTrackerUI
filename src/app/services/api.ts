import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

export type BugStatus = 'Open' | 'In Progress' | 'Closed';
export type BugPriority = 'Low' | 'Medium' | 'High';

export interface LoginRequest {
  email: string;
}

export interface LoginResponse {
  token: string;
}

export interface Bug {
  id: number;
  title: string;
  description: string;
  status: BugStatus;
  priority: BugPriority;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBugRequest {
  title: string;
  description: string;
  priority: BugPriority;
}

export interface UpdateBugRequest extends CreateBugRequest {
  status: BugStatus;
}

export interface DeleteBugResponse {
  message: string;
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

  getBugs() {
    return this.http.get<Bug[]>(`${this.baseUrl}/bugs`);
  }

  getBugById(id: number) {
    return this.http.get<Bug>(`${this.baseUrl}/bugs/${id}`);
  }

  createBug(data: CreateBugRequest) {
    return this.http.post<Bug>(`${this.baseUrl}/bugs`, data);
  }

  updateBug(id: number, data: UpdateBugRequest) {
    return this.http.put<Bug>(`${this.baseUrl}/bugs/${id}`, data);
  }

  deleteBug(id: number) {
    return this.http.delete<DeleteBugResponse>(`${this.baseUrl}/bugs/${id}`);
  }
}
