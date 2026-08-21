import { Component } from '@angular/core';
import { Users } from '../../models/users';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../services/user.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.css'
})
export class SignupComponent {

  constructor(private userService: UserService, private router: Router) {};

  user = new Users();
  isSubmitted: boolean = false;
  errorMessage = '';
  signupForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    profile: new FormControl('', [
      Validators.required,
      Validators.pattern(/^https?:\/\/(.+\.(?:jpg|jpeg|png|gif|webp)(?:\?.*)?)$/i)
    ]),
    role: new FormControl<number | null>(null, Validators.required)
  });
  roles = [
    { label: 'Owner', value: 0 },
    { label: 'Assignee', value: 1 }
  ];

  addUser() {
    this.userService.addUser(this.user).subscribe({
      next: (user) => {
        console.log('Sign Up Completed: ', user);;
        this.router.navigateByUrl('/login');
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage = error.error?.details || error.error?.message || 'Signup failed. Please try again.';
        console.error('Sign Up failed: ', error);
      }
    })
  }

  onSubmit() {
    this.isSubmitted = true;
    this.errorMessage = '';

    if (this.signupForm.valid) {
      this.user = { ...this.user, ...this.signupForm.value } as Users;
      this.addUser();
    } else {
      this.signupForm.markAllAsTouched();
    }
  }

}
