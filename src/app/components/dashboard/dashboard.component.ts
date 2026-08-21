import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { ProjectService } from '../../services/project.service';
import { Projects } from '../../models/projects';
import { IssueService } from '../../services/issue.service';
import { Issues } from '../../models/issues';
import { OnInit } from '@angular/core';
import { UserService } from '../../services/user.service';
import { UserContextService } from '../../services/user-context.service';

interface IssueColumn {
  name: string;
  icon: string;
  color: string;
  issues: Issues[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {

  constructor(
    private userService: UserService,
    private projectService: ProjectService,
    private issueService: IssueService,
    private router: Router,
    public userContext: UserContextService
  ) {}

  projects: Projects[] = [];
  issues: Issues[] = [];
  issuesAssigned = 0;
  private userNames: Record<number, string> = {};
  private userProfiles: Record<number, string> = {};
  private loadingUserIds = new Set<number>();

  ngOnInit(): void {
    this.loadUserData();
  }

  loadUserData(): void {
    this.userContext.load().subscribe({
      next: (data) => {
        this.projects = data.projects;
        const user = this.userContext.currentUser;
        this.roleSelected = user?.role === 1 ? 'Assignee' : 'Owner';
        const userId = user?.userId;
        this.issues = userId ? data.issues.filter((issue) => issue.createdBy === userId) : [];
        this.userContext.updateCounts(data.projects, data.issues);
        if (this.roleSelected === 'Owner' && this.projects.length > 0) {
          this.selectedProjectId = this.projects[0].projectId;
          this.getProjectIssues();
        }
        if (this.roleSelected === 'Assignee') {
          this.getAssigneeIssues();
        }
      },
      error: (error) => {
        console.log('Error: ', error);
      }
    })
  }

  getProjectsByUserId(): void {
    this.loadUserData();
  }

  getProjectIssues(): void {
    if (this.selectedProjectId === null) {
      return;
    }

    this.projectService.getIssues(this.selectedProjectId).subscribe({
      next: (data) => {
        this.issues = data;
        console.log('Project issues:', data);
      },
      error: (error) => {
        console.error('Could not load project issues:', error);
      }
    });
  }

  getAssigneeIssues(): void {
    const userId = this.userContext.currentUser?.userId;
    if (!userId) {
      console.error('No logged-in user found.');
      return;
    }

    this.issueService.getIssueByAssigneeId(userId).subscribe({
      next: (data) => {
        this.issuesAssigned = data.length;
        this.assigneeColumns = this.createColumns(data);
      },
      error: (error) => {
        console.error('Could not load assigned issues:', error);
      }
    });
  }

  getAllIssues() {
    this.issueService.getAllIssues().subscribe({
      next: (data) => {
        const userId = this.userContext.currentUser?.userId;
        this.issues = userId
          ? data.filter((issue) => issue.createdBy === userId)
          : [];
        this.userContext.issuesCreated = this.issues.length;
        console.log('Issues: ', data);
      },
      error: (error) => {
        console.log('Error: ', error);
      }
    })
  }

  getUsrname(userId: number | null | undefined): string {
    if (userId === null || userId === undefined) {
      return '';
    }

    const cachedName = this.userNames[userId];
    if (cachedName) {
      return cachedName;
    }

    if (!this.loadingUserIds.has(userId)) {
      this.loadingUserIds.add(userId);
      this.userService.getUserById(userId).subscribe({
        next: (user) => {
          this.userNames[userId] = user.name;
          this.userProfiles[userId] = user.profile;
          this.loadingUserIds.delete(userId);
        },
        error: (error) => {
          console.error(`Could not load user ${userId}:`, error);
          this.loadingUserIds.delete(userId);
        }
      });
    }

    return String(userId);
  }

  roleSelected: 'Owner' | 'Assignee' = 'Owner';

  selectedProjectId: number | null = null;
  assigneeFilter = '';
  priorityFilter = 'All';
  searchTerm = '';

  assigneeColumns: IssueColumn[] = this.createColumns([]);

  get selectedProject(): Projects | undefined {
    return this.projects.find((project) => project.projectId === this.selectedProjectId);
  }

  get projectName(): string {
    return this.selectedProject?.projectName ?? '';
  }

  get userName(): string {
    return this.userContext.currentUser?.name ?? '';
  }

  get userEmail(): string {
    return this.userContext.currentUser?.email ?? '';
  }

  get userProfile(): string {
    return this.userContext.currentUser?.profile ?? '';
  }

  get projectsCreated(): number {
    return this.userContext.projectsCreated;
  }

  get issuesCreated(): number {
    return this.userContext.issuesCreated;
  }

  get projectOwner(): string {
    return this.getUsrname(this.selectedProject?.projectOwner);
  }

  getUserProfile(userId: number | null | undefined): string {
    if (userId === null || userId === undefined) {
      return '';
    }

    if (this.userProfiles[userId]) {
      return this.userProfiles[userId];
    }

    this.getUsrname(userId);
    return '';
  }

  get startDate(): string {
    return this.formatDate(this.selectedProject?.startDate);
  }

  get endDate(): string {
    return this.formatDate(this.selectedProject?.endDate);
  }

  get columns(): IssueColumn[] {
    return this.createColumns(this.issues);
  }

  get projectAssignees(): string[] {
    return [...new Set(this.columns.flatMap((column) => column.issues.map((issue) => this.getUsrname(issue.assignee))))].sort();
  }

  get selectedProjectHasIssues(): boolean {
    return this.columns.some((column) => column.issues.length > 0);
  }

  openIssue(issue: Issues, projectName: string, status: string): void {
    this.router.navigate(['/issue-details', issue.issueId], {
      state: { issue, projectName, status, role: this.roleSelected }
    });
  }

  get visibleColumns(): IssueColumn[] {
    const search = this.searchTerm.trim();
    let searchPattern: RegExp | null = null;

    if (search) {
      try {
        searchPattern = new RegExp(search, 'i');
      } catch {
        searchPattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      }
    }

    const assignee = this.assigneeFilter.trim().toLowerCase();

    return this.columns.map((column) => ({
      ...column,
      issues: column.issues.filter((issue) => {
        const matchesSearch = !searchPattern || searchPattern.test(`${issue.summary} ${issue.description}`);
        const matchesAssignee = !assignee || this.getUsrname(issue.assignee).toLowerCase().includes(assignee);
        const matchesPriority = this.priorityFilter === 'All' || issue.priority === this.priorityFilter.toUpperCase();
        return matchesSearch && matchesAssignee && matchesPriority;
      })
    }));
  }

  get visibleAssigneeColumns(): IssueColumn[] {
    const search = this.searchTerm.trim();
    let searchPattern: RegExp | null = null;

    if (search) {
      try {
        searchPattern = new RegExp(search, 'i');
      } catch {
        searchPattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      }
    }

    return this.assigneeColumns.map((column) => ({
      ...column,
      issues: column.issues.filter((issue) => {
      return !searchPattern || searchPattern.test(`${issue.summary} ${issue.description}`);
      })
    }));
  }

  onProjectChange(projectId: number | null): void {
    this.selectedProjectId = projectId;
    this.issues = [];
    this.assigneeFilter = '';
    this.priorityFilter = 'All';
    this.searchTerm = '';
    this.getProjectIssues();
  }

  private createColumns(issues: Issues[]): IssueColumn[] {
    const columnDetails = [
      { name: 'TODO', icon: 'list', color: 'danger' },
      { name: 'DEVELOPMENT', icon: 'code', color: 'warning' },
      { name: 'TESTING', icon: 'tune', color: 'info' },
      { name: 'COMPLETED', icon: 'check', color: 'success' }
    ];

    return columnDetails.map((column) => ({
      ...column,
      issues: issues.filter((issue) => issue.status === column.name)
    }));
  }

  formatDate(date: string | undefined): string {
    if (!date) {
      return '';
    }

    const [year, month, day] = date.split('-');
    return `${day}-${month}-${year}`;
  }

  get dateRangeInvalid(): boolean {
    const startDate = this.selectedProject?.startDate;
    const endDate = this.selectedProject?.endDate;
    return Boolean(startDate && endDate && endDate < startDate);
  }
}
