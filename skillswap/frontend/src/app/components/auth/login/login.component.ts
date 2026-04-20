// src/app/components/auth/login/login.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-page">
      <div class="auth-bg"></div>
      <div class="auth-card">
        <div class="auth-header">
          <span class="logo">⚡</span>
          <h1>Welcome back</h1>
          <p>Sign in to continue swapping skills</p>
        </div>
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="field">
            <label>Email</label>
            <input type="email" formControlName="email" placeholder="you@example.com"
              [class.error]="form.get('email')?.invalid && form.get('email')?.touched">
            <span class="err" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">Valid email required</span>
          </div>
          <div class="field">
            <label>Password</label>
            <input type="password" formControlName="password" placeholder="••••••••"
              [class.error]="form.get('password')?.invalid && form.get('password')?.touched">
            <span class="err" *ngIf="form.get('password')?.invalid && form.get('password')?.touched">Min 6 characters</span>
          </div>
          <div class="server-err" *ngIf="serverError">{{serverError}}</div>
          <button type="submit" class="btn-primary" [disabled]="loading">
            <span *ngIf="!loading">Sign In</span>
            <span *ngIf="loading" class="spinner"></span>
          </button>
        </form>
        <p class="auth-switch">Don't have an account? <a routerLink="/register">Register</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: #0f1117; position: relative; overflow: hidden;
    }
    .auth-bg {
      position: absolute; inset: 0;
      background: radial-gradient(ellipse at 30% 50%, rgba(108,99,255,0.15) 0%, transparent 60%),
                  radial-gradient(ellipse at 70% 20%, rgba(167,139,250,0.1) 0%, transparent 50%);
    }
    .auth-card {
      width: 100%; max-width: 420px; background: #1a1d27;
      border: 1px solid rgba(255,255,255,0.08); border-radius: 20px;
      padding: 40px; position: relative; z-index: 1;
      box-shadow: 0 40px 80px rgba(0,0,0,0.4);
    }
    .auth-header { text-align: center; margin-bottom: 32px; }
    .logo { font-size: 2.5rem; display: block; margin-bottom: 12px; }
    h1 { color: #fff; font-size: 1.6rem; font-weight: 700; margin: 0 0 6px; }
    p { color: rgba(255,255,255,0.4); margin: 0; font-size: 0.9rem; }
    .auth-form { display: flex; flex-direction: column; gap: 20px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    label { color: rgba(255,255,255,0.7); font-size: 0.85rem; font-weight: 500; }
    input {
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 10px; padding: 12px 16px; color: #fff; font-size: 0.95rem;
      outline: none; transition: border-color 0.2s;
    }
    input:focus { border-color: #6c63ff; }
    input.error { border-color: #ef4444; }
    .err { color: #ef4444; font-size: 0.78rem; }
    .server-err {
      background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3);
      color: #ef4444; padding: 10px 14px; border-radius: 8px; font-size: 0.85rem;
    }
    .btn-primary {
      background: linear-gradient(135deg, #6c63ff, #a78bfa);
      border: none; border-radius: 10px; padding: 13px;
      color: #fff; font-size: 1rem; font-weight: 600; cursor: pointer;
      transition: opacity 0.2s; margin-top: 4px;
    }
    .btn-primary:hover { opacity: 0.9; }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .spinner {
      width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff; border-radius: 50%; animation: spin 0.8s linear infinite;
      display: inline-block;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .auth-switch { text-align: center; color: rgba(255,255,255,0.4); margin-top: 20px; font-size: 0.9rem; }
    .auth-switch a { color: #a78bfa; text-decoration: none; font-weight: 500; }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  serverError = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.serverError = '';
    this.auth.login(this.form.value).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.serverError = err.error?.message || 'Login failed';
        this.loading = false;
      }
    });
  }
}
