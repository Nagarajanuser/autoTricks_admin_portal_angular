import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="navbar navbar-expand-lg px-4 border-bottom shadow-sm">
      <div class="container-fluid p-0">
        <!-- Search bar (Decorative mock) -->
        <div class="search-box d-none d-md-flex align-items-center bg-light px-3 py-1.5 rounded-pill border">
          <i class="fa-solid fa-magnifying-glass text-muted me-2"></i>
          <input type="text" class="form-control border-0 bg-transparent p-0 shadow-none fs-7" placeholder="Search operations, analytics...">
        </div>

        <div class="d-flex align-items-center gap-3 ms-auto">
          <!-- Calendar Date display -->
          <div class="date-display d-none d-lg-flex align-items-center gap-2 text-muted px-3 py-1 bg-light rounded-pill border">
            <i class="fa-solid fa-calendar-day text-indigo"></i>
            <span class="fs-7 fw-bold">{{ todayDate }}</span>
          </div>

          <!-- Notification Bell Dropdown (Mock) -->
          <div class="dropdown">
            <button class="btn btn-icon btn-light rounded-circle shadow-sm border position-relative" type="button">
              <i class="fa-solid fa-bell text-muted"></i>
              <span class="position-absolute top-0 start-100 translate-middle p-1.5 bg-danger border border-light rounded-circle animate-pulse"></span>
            </button>
          </div>

          <!-- Vertical Divider -->
          <span class="vertical-divider mx-1 bg-secondary bg-opacity-20 d-inline-block"></span>

          <!-- Logout Button -->
          <button (click)="onLogout()" class="btn btn-logout rounded-pill d-flex align-items-center gap-2 px-3 fw-bold text-white shadow-sm border-0">
            <i class="fa-solid fa-right-from-bracket"></i>
            <span class="d-none d-sm-inline">Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      height: 70px;
      background-color: #ffffff;
      border-color: rgba(0, 0, 0, 0.06) !important;
      font-family: 'Outfit', -apple-system, sans-serif;
    }

    .fs-7 {
      font-size: 0.85rem;
    }

    .search-box {
      width: 280px;
      height: 40px;
    }

    .btn-icon {
      width: 40px;
      height: 40px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .text-indigo {
      color: #6366f1;
    }

    .vertical-divider {
      width: 1px;
      height: 24px;
    }

    .btn-logout {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      font-size: 0.85rem;
      height: 40px;
      transition: all 0.3s ease;
    }

    .btn-logout:hover {
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3) !important;
      transform: translateY(-1px);
    }

    .animate-pulse {
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% {
        transform: translate(-50%, -50%) scale(0.95);
        box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
      }
      70% {
        transform: translate(-50%, -50%) scale(1);
        box-shadow: 0 0 0 6px rgba(239, 68, 68, 0);
      }
      100% {
        transform: translate(-50%, -50%) scale(0.95);
        box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
      }
    }
  `]
})
export class NavbarComponent {
  private authService = inject(AuthService);
  
  todayDate: string = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  onLogout() {
    this.authService.logout();
  }
}
