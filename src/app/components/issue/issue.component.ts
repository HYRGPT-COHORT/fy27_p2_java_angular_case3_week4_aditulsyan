import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../services/project.service';
import { IssueService } from '../../services/issue.service';
import { UserService } from '../../services/user.service';
import { Projects } from '../../models/projects';
import { Issues, Priority, Status, Type } from '../../models/issues';
import { Users } from '../../models/users';
import { OnInit } from '@angular/core';
import { UserContextService } from '../../services/user-context.service';

@Component({
  selector: 'app-issue',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './issue.component.html',
  styleUrl: './issue.component.css'
})
export class IssueComponent implements OnInit {
  issue = new Issues();
  projects: Projects[] = [];
  assignees: Users[] = [];
  issueTypes = Object.values(Type);
  priorities = Object.values(Priority);
  statuses = Object.values(Status);
  isSubmitted = false;
  storyPointInvalid = false;

  constructor(
    private userService: UserService,
    private projectService: ProjectService,
    private issueService: IssueService,
    public userContext: UserContextService
  ) {}

  ngOnInit(): void {
    this.userContext.load().subscribe({
      next: (data) => this.userContext.updateCounts(data.projects, data.issues),
      error: (error) => console.error('Could not load user data:', error)
    });

    this.projectService.getAllProject().subscribe({
      next: (projects) => {
        this.projects = projects;
      },
      error: (error) => {
        console.error('Could not load projects:', error);
      }
    });

    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.assignees = users.filter((user) => user.role === 1);
      },
      error: (error) => {
        console.error('Could not load assignees:', error);
      }
    });
  }

  get userName(): string { return this.userContext.currentUser?.name ?? ''; }
  get userEmail(): string { return this.userContext.currentUser?.email ?? ''; }
  get projectsCreated(): number { return this.userContext.projectsCreated; }
  get issuesCreated(): number { return this.userContext.issuesCreated; }

  validateStoryPoint(value: number | null): void {
    this.storyPointInvalid = !value || value < 2 || !Number.isInteger(value)
      || Array.from({ length: Math.floor(Math.sqrt(value)) - 1 }, (_, index) => index + 2)
        .some((divisor) => value % divisor === 0);
  }

  addIssue(issue: Omit<Issues, 'issueId'>): void {
    this.issueService.addIssue(issue).subscribe({
      next: (data) => {
        console.log('Issue added:', data);
      },
      error: (error) => {
        console.error('Could not add issue:', error);
      }
    });
  }

  onSubmit(form: NgForm): void {
    this.isSubmitted = true;

    this.validateStoryPoint(this.issue.storyPoint);

    if (form.valid && !this.storyPointInvalid) {
      const userId = this.userContext.currentUser?.userId;
      if (!userId) {
        console.error('No logged-in user found.');
        return;
      }

      this.issue.createdOn = new Date().toISOString().split('T')[0];
      this.issue.createdBy = userId;
      this.addIssue(this.issue);
    }
  }

  resetForm(form: NgForm): void {
    form.resetForm();
    this.issue = new Issues();
    this.storyPointInvalid = false;
    this.isSubmitted = false;
  }

}
