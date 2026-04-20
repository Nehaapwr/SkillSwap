// src/app/components/auth/register/register.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-page">
      <div class="auth-bg"></div>
      <div class="auth-card">
        <div class="auth-header">
          <span class="logo">⚡</span>
          <h1>Join SkillSwap</h1>
          <p>Trade your skills, learn something new</p>
        </div>
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="field">
            <label>Full Name</label>
            <input type="text" formControlName="name" placeholder="John Doe">
            <span class="err" *ngIf="form.get('name')?.invalid && form.get('name')?.touched">Name is required</span>
          </div>
          <div class="field">
            <label>Email</label>
            <input type="email" formControlName="email" placeholder="you@example.com">
            <span class="err" *ngIf="form.get('email')?.invalid && form.get('email')?.touched">Valid email required</span>
          </div>
          <div class="field">
            <label>Password</label>
            <input type="password" formControlName="password" placeholder="Min 6 characters">
            <span class="err" *ngIf="form.get('password')?.invalid && form.get('password')?.touched">Min 6 characters</span>
          </div>
          <div class="field">
            <label>Confirm Password</label>
            <input type="password" formControlName="confirmPassword" placeholder="Repeat password">
            <span class="err" *ngIf="form.errors?.['mismatch'] && form.get('confirmPassword')?.touched">Passwords don't match</span>
          </div>
          <div class="server-err" *ngIf="serverError">{{serverError}}</div>
          <button type="submit" class="btn-primary" [disabled]="loading">
            <span *ngIf="!loading">Create Account</span>
            <span *ngIf="loading" class="spinner"></span>
          </button>
        </form>
        <p class="auth-switch">Already have an account? <a routerLink="/login">Sign In</a></p>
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
      background: radial-gradient(ellipse at 70% 50%, rgba(108,99,255,0.15) 0%, transparent 60%),
                  radial-gradient(ellipse at 30% 20%, rgba(167,139,250,0.1) 0%, transparent 50%);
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
    .auth-form { display: flex; flex-direction: column; gap: 16px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    label { color: rgba(255,255,255,0.7); font-size: 0.85rem; font-weight: 500; }
    input {
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 10px; padding: 12px 16px; color: #fff; font-size: 0.95rem;
      outline: none; transition: border-color 0.2s;
    }
    input:focus { border-color: #6c63ff; }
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
      border-top-color: #fff; border-radius: 50%; animation: spin 0.8s linear infinite; display: inline-block;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .auth-switch { text-align: center; color: rgba(255,255,255,0.4); margin-top: 20px; font-size: 0.9rem; }
    .auth-switch a { color: #a78bfa; text-decoration: none; font-weight: 500; }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  serverError = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      name:            ['', Validators.required],
      email:           ['', [Validators.required, Validators.email]],
      password:        ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatch });
  }

  passwordMatch(group: FormGroup) {
    return group.get('password')?.value === group.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    const { name, email, password } = this.form.value;
    this.auth.register({ name, email, password }).subscribe({
      next: () => this.router.navigate(['/profile']),
      error: (err) => {
        this.serverError = err.error?.message || 'Registration failed';
        this.loading = false;
      }
    });
  }
}
