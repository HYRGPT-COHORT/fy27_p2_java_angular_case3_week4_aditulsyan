import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Users } from '../models/users';
import { Observable } from 'rxjs';
import { Issues } from '../models/issues';

const USER_API_URL = 'http://localhost:8084';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private http: HttpClient) { } // Dependency Injection of HttpClient

  getAllUsers(): Observable<Users[]> {
    return this.http.get<Users[]>(`${USER_API_URL}/users`)
  }

  getUserById(userId: number): Observable<Users> {
    return this.http.get<Users>(`${USER_API_URL}/users/${userId}`);
  }

  // getIssuesByUser(userId: number): Observable<Issues[]> {
  //   return this.http.get<Issues[]>(``)
  // }

  login(email: string, password: string): Observable<Users> {
    console.log('lohin using, email: ', email , ' password: ', password);
    return this.http.post<Users>(`${USER_API_URL}/users/login`,{
      email,
      password
    });
  }

  addUser(user: Omit<Users, 'userId'>): Observable<Users> {
    return this.http.post<Users>(`${USER_API_URL}/users`, user);
  }

}
