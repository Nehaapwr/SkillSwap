// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { User } from '../models/index';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    const stored = localStorage.getItem('skillswap_user');
    if (stored) this.currentUserSubject.next(JSON.parse(stored));
  }

  get currentUser(): User | null { return this.currentUserSubject.value; }
  get token(): string | null { return localStorage.getItem('skillswap_token'); }
  get isLoggedIn(): boolean { return !!this.token && !!this.currentUser; }

  register(data: { name: string; email: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, data).pipe(
      tap((res: any) => this.setSession(res))
    );
  }

  login(data: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, data).pipe(
      tap((res: any) => this.setSession(res))
    );
  }

  getMe(): Observable<any> {
    return this.http.get(`${this.apiUrl}/auth/me`).pipe(
      tap((res: any) => {
        this.currentUserSubject.next(res.user);
        localStorage.setItem('skillswap_user', JSON.stringify(res.user));
      })
    );
  }

  logout(): void {
    localStorage.removeItem('skillswap_token');
    localStorage.removeItem('skillswap_user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  updateCurrentUser(user: User): void {
    this.currentUserSubject.next(user);
    localStorage.setItem('skillswap_user', JSON.stringify(user));
  }

  private setSession(res: any): void {
    localStorage.setItem('skillswap_token', res.token);
    localStorage.setItem('skillswap_user', JSON.stringify(res.user));
    this.currentUserSubject.next(res.user);
  }
}
