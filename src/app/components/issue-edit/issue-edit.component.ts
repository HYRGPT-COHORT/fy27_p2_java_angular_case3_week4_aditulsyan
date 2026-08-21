import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Issues, Priority, Status, Type } from '../../models/issues';
import { OnInit } from '@angular/core';
import { UserContextService } from '../../services/user-context.service';
import { IssueService } from '../../services/issue.service';
import { UserService } from '../../services/user.service';
import { Users } from '../../models/users';
import { Projects } from '../../models/projects';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-issue-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './issue-edit.component.html',
  styleUrl: './issue-edit.component.css'
})
export class IssueEditComponent implements OnInit {
  issue: Issues = history.state.issue ?? new Issues();
  private initialIssue: Issues = { ...this.issue };

  constructor(
    public userContext: UserContextService,
    private issueService: IssueService,
    private userService: UserService,
    private projectService: ProjectService
  ) {}

  assignees: Users[] = [];
  projects: Projects[] = [];
  errorMessage = '';
  storyPointInvalid = false;

  ngOnInit(): void {
    this.userContext.load().subscribe({
      next: (data) => this.userContext.updateCounts(data.projects, data.issues),
      error: (error) => console.error('Could not load user data:', error)
    });

    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.assignees = users.filter((user) => user.role === 1);
      },
      error: (error) => console.error('Could not load assignees:', error)
    });

    this.projectService.getAllProject().subscribe({
      next: (projects) => this.projects = projects,
      error: (error) => console.error('Could not load projects:', error)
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

  issueTypes = Object.values(Type);
  priorities = Object.values(Priority);
  statuses = Object.values(Status);
  isSubmitted = false;

  onSubmit(form: NgForm): void {
    this.isSubmitted = true;
    this.validateStoryPoint(this.issue.storyPoint);

    if (form.valid && !this.storyPointInvalid && this.issue.issueId) {
      this.errorMessage = '';
      this.issue.lastUpdated = new Date().toISOString().split('T')[0];
      console.log('issue for update: ', this.issue);
      this.issueService.updateIssue(this.issue, this.issue.issueId).subscribe({
        next: (message) => {
          console.log('Issue updated:', message);
        },
        error: (error) => {
          this.errorMessage = error.error?.details || error.error?.message || 'Could not update issue.';
          console.error('Could not update issue:', error);
        }
      });
    }
  }

  resetForm(form: NgForm): void {
    this.issue = { ...this.initialIssue };
    form.resetForm(this.issue);
    this.validateStoryPoint(this.issue.storyPoint);
    this.isSubmitted = false;
  }

}
