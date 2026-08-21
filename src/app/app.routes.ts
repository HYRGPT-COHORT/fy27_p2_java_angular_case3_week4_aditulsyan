import { Routes } from '@angular/router';
import { SignupComponent } from './components/signup/signup.component';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProjectComponent } from './components/project/project.component';
import { IssueComponent } from './components/issue/issue.component';
import { IssueDetailComponent } from './components/issue-detail/issue-detail.component';
import { IssueEditComponent } from './components/issue-edit/issue-edit.component';
import { AuthGuard } from './services/auth.guard';

export const routes: Routes = [
    {path: '', redirectTo: '/login', pathMatch: 'full'},
    {path: 'signup', component: SignupComponent},
    {path: 'login', component: LoginComponent},
    {path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard]},
    {path: 'project', component: ProjectComponent},
    {path: 'issue', component: IssueComponent},
    {path: 'issue-details/:id', component: IssueDetailComponent},
    {path: 'issue-edit', component: IssueEditComponent}
];
