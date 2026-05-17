import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="sidebar d-flex flex-column flex-shrink-0 p-3 text-white">
      <!-- Brand Logo -->
      <a href="/" class="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none brand-header gap-2">
        <i class="fa-solid fa-shield-halved fs-3 text-primary-gradient"></i>
        <span class="fs-4 fw-bold tracking-wider">AutoTricks <span class="admin-label fs-6 fw-bold">Admin</span></span>
      </a>
      <hr class="border-secondary my-3">
      
      <!-- Nav Menu -->
      <ul class="nav nav-pills flex-column mb-auto gap-2">
        <li class="nav-item">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-link text-white d-flex align-items-center gap-3 py-2 px-3 rounded-3">
            <i class="fa-solid fa-chart-line fs-5"></i>
            <span>Dashboard</span>
          </a>
        </li>

        <!-- HR Section Links -->
        <ng-container *ngIf="userRole() === 'HR'">
          <li class="nav-section-title text-uppercase text-muted fw-bold small mt-3 mb-1 px-3">
            HR Console
          </li>
          <li>
            <a routerLink="/employees" routerLinkActive="active" class="nav-link text-white d-flex align-items-center gap-3 py-2 px-3 rounded-3">
              <i class="fa-solid fa-users fs-5"></i>
              <span>Employees</span>
            </a>
          </li>
          <li>
            <a routerLink="/leaves" routerLinkActive="active" class="nav-link text-white d-flex align-items-center gap-3 py-2 px-3 rounded-3">
              <i class="fa-solid fa-calendar-check fs-5"></i>
              <span>Leave Applications</span>
            </a>
          </li>
          <li>
            <a routerLink="/payroll" routerLinkActive="active" class="nav-link text-white d-flex align-items-center gap-3 py-2 px-3 rounded-3">
              <i class="fa-solid fa-credit-card fs-5"></i>
              <span>Payroll Console</span>
            </a>
          </li>
        </ng-container>

        <!-- Project Manager Links -->
        <ng-container *ngIf="userRole() === 'Project Manager'">
          <li class="nav-section-title text-uppercase text-muted fw-bold small mt-3 mb-1 px-3">
            PM Console
          </li>
          <li>
            <a routerLink="/projects" routerLinkActive="active" class="nav-link text-white d-flex align-items-center gap-3 py-2 px-3 rounded-3">
              <i class="fa-solid fa-folder-tree fs-5"></i>
              <span>Projects Control</span>
            </a>
          </li>
          <li>
            <a routerLink="/tasks" routerLinkActive="active" class="nav-link text-white d-flex align-items-center gap-3 py-2 px-3 rounded-3">
              <i class="fa-solid fa-list-check fs-5"></i>
              <span>Tasks Board</span>
            </a>
          </li>
          <li>
            <a routerLink="/timesheets" routerLinkActive="active" class="nav-link text-white d-flex align-items-center gap-3 py-2 px-3 rounded-3">
              <i class="fa-solid fa-clock-rotate-left fs-5"></i>
              <span>Timesheets View</span>
            </a>
          </li>
        </ng-container>
      </ul>

      <hr class="border-secondary">
      <div class="user-profile px-2 d-flex align-items-center gap-3 py-2">
        <div class="avatar-circle shadow">
          {{ getInitials(currentUser()?.sub) }}
        </div>
        <div class="user-info text-truncate">
          <h6 class="mb-0 text-white fw-bold text-truncate">{{ currentUser()?.sub | titlecase }}</h6>
          <span class="badge bg-primary bg-opacity-25 text-primary-light text-uppercase rounded-pill fw-bold text-truncate" style="font-size: 0.65rem;">
            {{ userRole() }}
          </span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .sidebar {
      background-color: #0f172a;
      width: 280px;
      height: 100vh;
      box-shadow: 4px 0 10px rgba(0,0,0,0.15);
      font-family: 'Outfit', -apple-system, sans-serif;
    }
    
    .brand-header {
      padding: 0.5rem 0.5rem;
    }
    
    .text-primary-gradient {
      background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .admin-label {
      background: #6366f1;
      color: #ffffff;
      padding: 0.15rem 0.45rem;
      border-radius: 4px;
      font-size: 0.75rem !important;
      margin-left: 0.25rem;
    }

    .nav-section-title {
      font-size: 0.7rem;
      letter-spacing: 1px;
    }

    .nav-link {
      transition: all 0.2s ease;
      color: rgba(255, 255, 255, 0.75) !important;
    }

    .nav-link:hover {
      background-color: rgba(255, 255, 255, 0.05);
      color: #ffffff !important;
      transform: translateX(3px);
    }

    .nav-link.active {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%) !important;
      color: #ffffff !important;
      box-shadow: 0 4px 15px rgba(99, 102, 241, 0.35);
    }

    .avatar-circle {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
      color: white;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
    }

    .text-primary-light {
      color: #818cf8;
    }
  `]
})
export class SidebarComponent {
  private authService = inject(AuthService);

  currentUser = this.authService.currentUser;
  
  userRole() {
    return this.currentUser()?.role || '';
  }

  getInitials(username: string): string {
    if (!username) return 'AD';
    return username.slice(0, 2).toUpperCase();
  }
}
