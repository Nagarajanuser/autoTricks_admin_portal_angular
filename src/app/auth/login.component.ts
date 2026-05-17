import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-wrapper d-flex align-items-center justify-content-center min-vh-100">
      <div class="card border-0 shadow-lg p-4 login-card glass-panel animate-fade-in">
        <div class="card-body text-center">
          <!-- Logo & Brand Header -->
          <div class="brand-logo mb-4 d-inline-flex align-items-center justify-content-center shadow-lg">
            <i class="fa-solid fa-shield-halved text-white fs-2"></i>
          </div>
          <h3 class="fw-bold mb-1 text-white fs-3">Admin Portal Control</h3>
          <p class="text-white-50 mb-4 small text-uppercase tracking-wider fw-semibold">AutoTricks Private Limited</p>
          
          <!-- Alert Banner -->
          <div *ngIf="errorMessage()" class="alert alert-danger border-0 p-3 mb-4 rounded-3 text-start small d-flex align-items-center gap-3">
            <i class="fa-solid fa-triangle-exclamation fs-5"></i>
            <div>{{ errorMessage() }}</div>
          </div>

          <!-- Form Details -->
          <form (ngSubmit)="onSubmit()" #loginForm="ngForm">
            <!-- Username Input -->
            <div class="mb-3 text-start">
              <label class="form-label text-white-50 small fw-bold">Admin Username</label>
              <div class="input-group">
                <span class="input-group-text bg-white bg-opacity-10 border-0 text-white-50 px-3">
                  <i class="fa-solid fa-user"></i>
                </span>
                <input 
                  type="text" 
                  name="username" 
                  class="form-control bg-white bg-opacity-10 border-0 text-white placeholder-light shadow-none form-control-lg text-field fs-6" 
                  placeholder="Enter username" 
                  [(ngModel)]="credentials.username" 
                  required
                  autocomplete="username">
              </div>
            </div>

            <!-- Password Input -->
            <div class="mb-4 text-start">
              <label class="form-label text-white-50 small fw-bold">Secure Password</label>
              <div class="input-group">
                <span class="input-group-text bg-white bg-opacity-10 border-0 text-white-50 px-3">
                  <i class="fa-solid fa-lock"></i>
                </span>
                <input 
                  type="password" 
                  name="password" 
                  class="form-control bg-white bg-opacity-10 border-0 text-white placeholder-light shadow-none form-control-lg text-field fs-6" 
                  placeholder="••••••••" 
                  [(ngModel)]="credentials.password" 
                  required
                  autocomplete="current-password">
              </div>
            </div>

            <!-- Submit Button -->
            <button 
              type="submit" 
              class="btn btn-light btn-lg w-100 rounded-pill shadow-lg fw-bold hover-scale text-primary d-flex align-items-center justify-content-center gap-2 border-0" 
              [disabled]="loginForm.invalid || isLoading()">
              <span *ngIf="isLoading()" class="spinner-border spinner-border-sm text-primary" role="status" aria-hidden="true"></span>
              <span>{{ isLoading() ? 'Securing Console...' : 'Access Portal' }}</span>
            </button>
          </form>
          
          <div class="mt-4 text-white-50 small">
            <i class="fa-solid fa-circle-info me-1"></i> Use your PM or HR credentials to log in.
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      background: radial-gradient(circle at 10% 20%, #1e1b4b 0%, #0f172a 100%);
      font-family: 'Outfit', -apple-system, sans-serif;
    }

    .login-card {
      width: 100%;
      max-width: 440px;
    }

    .glass-panel {
      background: rgba(255, 255, 255, 0.04);
      backdrop-filter: blur(25px);
      -webkit-backdrop-filter: blur(25px);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 1.5rem;
    }

    .brand-logo {
      width: 64px;
      height: 64px;
      border-radius: 1.25rem;
      background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
      margin-bottom: 1.5rem;
    }

    .placeholder-light::placeholder {
      color: rgba(255, 255, 255, 0.35);
    }

    .text-field {
      height: 52px;
      color: #ffffff !important;
      transition: background-color 0.2s ease;
    }

    .text-field:focus {
      background-color: rgba(255, 255, 255, 0.15) !important;
    }

    .input-group {
      border-radius: 0.75rem;
      overflow: hidden;
    }

    .hover-scale {
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      height: 52px;
      background: #ffffff;
      color: #4f46e5 !important;
    }

    .hover-scale:hover:not(:disabled) {
      transform: scale(1.02);
      box-shadow: 0 10px 25px rgba(99, 102, 241, 0.4) !important;
    }

    .hover-scale:disabled {
      opacity: 0.7;
      background: rgba(255, 255, 255, 0.8);
      color: rgba(79, 70, 229, 0.7) !important;
    }

    .animate-fade-in {
      animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  credentials = {
    username: '',
    password: ''
  };

  isLoading = signal(false);
  errorMessage = signal('');

  onSubmit() {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.login(this.credentials).subscribe({
      next: () => {
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage.set(err.message || 'Invalid username or password.');
        this.isLoading.set(false);
      }
    });
  }
}
