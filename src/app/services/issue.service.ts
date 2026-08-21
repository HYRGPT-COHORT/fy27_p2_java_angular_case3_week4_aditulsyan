import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Issues } from '../models/issues';

const ISSUE_API_URL = 'http://localhost:8084';

@Injectable({
  providedIn: 'root'
})
export class IssueService {

  constructor(private http: HttpClient) { }

  getAllIssues(): Observable<Issues[]> {
    return this.http.get<Issues[]>(`${ISSUE_API_URL}/issues`);
  }

  // getIssueCreatedById(issueId: string): Observable<Issues> {
  //   return this.http.get<Issues>('');
  // }

  addIssue(issue: Omit<Issues, 'issueId'>): Observable<Issues> {
    return this.http.post<Issues>(`${ISSUE_API_URL}/issues`, issue);
  }

  updateIssue(issue: Issues, issueId: number): Observable<string> {
    return this.http.put(`${ISSUE_API_URL}/issues/${issueId}`, issue, {
      responseType: 'text'
    });
  }

  getIssueByAssigneeId(assigneeId: number): Observable<Issues[]> {
    return this.http.get<Issues[]>(`${ISSUE_API_URL}/issues/assignee/${assigneeId}`);
  }
}
