import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Projects } from '../../models/projects';
import { ProjectService } from '../../services/project.service';
import { OnInit } from '@angular/core';
import { UserContextService } from '../../services/user-context.service';

@Component({
  selector: 'app-project',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './project.component.html',
  styleUrl: './project.component.css'
})
export class ProjectComponent implements OnInit {
  project = new Projects();

  constructor(
    private projectService: ProjectService,
    public userContext: UserContextService
  ) {}

  ngOnInit(): void {
    this.userContext.load().subscribe({
      next: (data) => this.userContext.updateCounts(data.projects, data.issues),
      error: (error) => console.error('Could not load user data:', error)
    });
  }

  get userName(): string { return this.userContext.currentUser?.name ?? ''; }
  get userEmail(): string { return this.userContext.currentUser?.email ?? ''; }
  get projectsCreated(): number { return this.userContext.projectsCreated; }
  get issuesCreated(): number { return this.userContext.issuesCreated; }

  get dateRangeInvalid(): boolean {
    return !!this.project.startDate && !!this.project.endDate
      && this.project.endDate < this.project.startDate;
  }

  isSubmitted = false;

  addProject(project: Projects): void {
    this.projectService.addProject(project).subscribe({
      next: (data) => {
        console.log('project added: ', data);
      },
      error: (error) => {
        console.log('Errro: ', error);
      }
    })
  }

  onSubmit(form: NgForm): void {
    this.isSubmitted = true;

    const userId = this.userContext.currentUser?.userId;
    if (!userId) {
      console.error('No logged-in user found.');
      return;
    }

    this.project.projectOwner = userId;

    if (form.valid && !this.dateRangeInvalid) {
      console.log('Project: ', this.project);
      this.addProject(this.project);
    }
  }

  resetForm(form: NgForm): void {
    form.resetForm();
    this.project = new Projects();
    this.isSubmitted = false;
  }

}
