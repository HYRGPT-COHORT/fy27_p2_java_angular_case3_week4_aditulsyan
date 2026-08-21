import { Component } from '@angular/core';
import { Users } from '../../models/users';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../services/user.service';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  constructor(private userService: UserService, private router: Router) { }

  user = new Users();
  isSubmitted: boolean = false;
  errorMessage = '';
  users: Users[] = [];

  getAllusers() {
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        console.log('Users loaded:', data);
      },
      error: (error) => {
        console.error('Could not load users:', error);
      }
    });
  }

  login() {
    this.errorMessage = '';
    this.userService.login(this.user.email, this.user.password).subscribe({
      next: (user) => {
        sessionStorage.setItem('user', JSON.stringify(user));
        console.log('Login successful:', user);
        this.router.navigateByUrl('/dashboard');
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 400) {
          this.errorMessage = error.error?.details || error.error?.message || 'Invalid email or password.';
        } else {
          this.errorMessage = 'Unable to log in. Please try again later.';
          console.error('Login failed: ', error);
        }
      }
    })
  }

  onSubmit(form: NgForm) {
    this.isSubmitted = true;
    this.errorMessage = '';

    if (form.valid) {
      this.login();
    }
  }

}
