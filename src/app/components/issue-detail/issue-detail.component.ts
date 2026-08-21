import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Issues, Status } from '../../models/issues';
import { OnInit } from '@angular/core';
import { UserContextService } from '../../services/user-context.service';
import { IssueService } from '../../services/issue.service';

@Component({
  selector: 'app-issue-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './issue-detail.component.html',
  styleUrl: './issue-detail.component.css'
})
export class IssueDetailComponent implements OnInit {

  constructor(
    public userContext: UserContextService,
    private issueService: IssueService
  ) {}

  ngOnInit(): void {
    this.userContext.load().subscribe({
      next: (data) => {
        this.userContext.updateCounts(data.projects, data.issues);
        this.roleSelected = this.userContext.currentUser?.role === 1 ? 'Assignee' : 'Owner';
      },
      error: (error) => console.error('Could not load user data:', error)
    });
  }

  get userName(): string { return this.userContext.currentUser?.name ?? ''; }
  get userEmail(): string { return this.userContext.currentUser?.email ?? ''; }
  get projectsCreated(): number { return this.userContext.projectsCreated; }
  get issuesCreated(): number { return this.userContext.issuesCreated; }

  roleSelected: 'Owner' | 'Assignee' = 'Owner';

  issue: Issues | null = history.state.issue ?? null;
  projectName: string = history.state.projectName ?? 'Project Board';
  status: Status = history.state.status ?? this.issue?.status ?? Status.TODO;
  statusOptions = Object.values(Status);
  updateMessage = '';
  errorMessage = '';

  saveUpdates(): void {
    if (!this.issue?.issueId) {
      this.errorMessage = 'Issue details are not available.';
      return;
    }

    this.updateMessage = '';
    this.errorMessage = '';
    this.issue.status = this.status;
    this.issue.lastUpdated = new Date().toISOString().split('T')[0];

    this.issueService.updateIssue(this.issue, this.issue.issueId).subscribe({
      next: (message) => {
        this.updateMessage = message || 'Issue updated successfully.';
        console.log('Issue status updated:', this.issue);
      },
      error: (error) => {
        this.errorMessage = error.error?.details || error.error?.message || 'Could not update issue.';
        console.error('Could not update issue:', error);
      }
    });
  }

}
