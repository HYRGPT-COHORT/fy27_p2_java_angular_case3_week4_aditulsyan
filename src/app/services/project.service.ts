import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Projects } from '../models/projects';
import { Issues } from '../models/issues';

const PROJECT_API_URL = 'http://localhost:8084';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  constructor(private http: HttpClient) { }

  getAllProject(): Observable<Projects[]> {
    return this.http.get<Projects[]>(`${PROJECT_API_URL}/projects`);
  }

  getProjectByUserId(userId: number): Observable<Projects[]> {
    return this.http.get<Projects[]>(`${PROJECT_API_URL}/projects/owner/${userId}`)
  }

  getIssues(projectId: number): Observable<Issues[]> {
    return this.http.get<Issues[]>(`${PROJECT_API_URL}/projects/${projectId}/issues`);
  }

  addProject(project: Omit<Projects,'projectId'>): Observable<Projects> {
    return this.http.post<Projects>(`${PROJECT_API_URL}/projects`, project);
  }
}
