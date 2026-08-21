import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, Observable, of } from 'rxjs';
import { IssueService } from './issue.service';
import { ProjectService } from './project.service';
import { Issues } from '../models/issues';
import { Projects } from '../models/projects';
import { Users } from '../models/users';

@Injectable({
  providedIn: 'root'
})
export class UserContextService {
  currentUser: Users | null = null;
  projectsCreated = 0;
  issuesCreated = 0;

  constructor(
    private projectService: ProjectService,
    private issueService: IssueService,
    private router: Router
  ) {}

  logout(): void {
    sessionStorage.removeItem('user');
    this.currentUser = null;
    this.projectsCreated = 0;
    this.issuesCreated = 0;
    this.router.navigateByUrl('/login');
  }

  load(): Observable<{ projects: Projects[]; issues: Issues[] }> {
    const storedUser = sessionStorage.getItem('user');
    this.currentUser = storedUser ? JSON.parse(storedUser) as Users : null;

    if (!this.currentUser?.userId) {
      this.projectsCreated = 0;
      this.issuesCreated = 0;
      return of({ projects: [], issues: [] });
    }

    return forkJoin({
      projects: this.projectService.getProjectByUserId(this.currentUser.userId),
      issues: this.issueService.getAllIssues()
    });
  }

  updateCounts(projects: Projects[], issues: Issues[]): void {
    const userId = this.currentUser?.userId;
    this.projectsCreated = projects.length;
    this.issuesCreated = userId
      ? issues.filter((issue) => issue.createdBy === userId).length
      : 0;
  }
}
