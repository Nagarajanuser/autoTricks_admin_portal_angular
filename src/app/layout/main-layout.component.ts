import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import { NavbarComponent } from './navbar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, NavbarComponent],
  template: `
    <div class="d-flex w-100 min-vh-100 overflow-hidden">
      <!-- Fixed Sidebar -->
      <app-sidebar></app-sidebar>

      <!-- Main Contents Frame -->
      <div class="main-content-frame d-flex flex-column flex-grow-1 min-vh-100 bg-light">
        <!-- Top Navbar -->
        <app-navbar></app-navbar>

        <!-- Dynamic Content Viewport -->
        <main class="flex-grow-1 overflow-auto p-4 bg-slate-50">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .main-content-frame {
      min-width: 0; /* Prevents overflow issues with flex items */
    }
    
    .bg-slate-50 {
      background-color: #f8fafc;
    }
  `]
})
export class MainLayoutComponent {}
