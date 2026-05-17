import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container" *ngIf="!isLoading(); else loadingTpl">
      <!-- Error Alert -->
      <div *ngIf="errorMsg()" class="alert alert-danger border-0 shadow-sm p-4 rounded-4 mb-4 d-flex align-items-center gap-3">
        <i class="fa-solid fa-circle-exclamation fs-3"></i>
        <div>
          <h5 class="alert-heading fw-bold mb-1">Retrieval Failed</h5>
          <p class="mb-0 small text-muted">{{ errorMsg() }}</p>
        </div>
      </div>

      <!-- Welcome Banner -->
      <div class="welcome-banner p-4 p-md-5 rounded-4 shadow-sm mb-4 text-white d-flex align-items-center justify-content-between position-relative overflow-hidden">
        <div class="welcome-content z-index-1">
          <span class="badge bg-white bg-opacity-20 text-white rounded-pill px-3 py-1.5 mb-3 fw-bold small text-uppercase tracking-wider">
            System Console
          </span>
          <h1 class="fw-bold display-6 mb-2">Welcome back, {{ currentUser()?.sub | titlecase }}!</h1>
          <p class="mb-0 text-white-50 fs-5" *ngIf="userRole() === 'HR'">
            Manage personnel directories, approve pending leave queues, and disburse corporate payroll.
          </p>
          <p class="mb-0 text-white-50 fs-5" *ngIf="userRole() === 'Project Manager'">
            Review ongoing development projects, track allocated tasks, and verify team timesheet logs.
          </p>
        </div>
        <div class="d-none d-lg-block z-index-1 welcome-graphic">
          <i class="fa-solid fa-chart-line text-white opacity-10" style="font-size: 10rem;"></i>
        </div>
        <div class="welcome-glow position-absolute"></div>
      </div>

      <!-- ============================================== -->
      <!-- HR ROLE DASHBOARD                              -->
      <!-- ============================================== -->
      <div *ngIf="userRole() === 'HR' && data()">
        <!-- Grid Stat Cards -->
        <div class="row g-4 mb-4">
          <!-- Total Employees -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="stat-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between theme-blue position-relative overflow-hidden">
              <div class="d-flex align-items-center justify-content-between">
                <span class="text-white-50 text-uppercase fw-bold small tracking-wider">Total Headcount</span>
                <div class="icon-bubble shadow">
                  <i class="fa-solid fa-users text-white fs-4"></i>
                </div>
              </div>
              <div class="mt-4">
                <h2 class="display-5 fw-bold text-white mb-1">{{ data().stats.total_employees }}</h2>
                <p class="mb-0 text-white-50 small"><i class="fa-solid fa-arrow-up me-1"></i> Active employees enrolled</p>
              </div>
              <div class="bg-card-wave position-absolute"></div>
            </div>
          </div>

          <!-- Present Today -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="stat-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between theme-emerald position-relative overflow-hidden">
              <div class="d-flex align-items-center justify-content-between">
                <span class="text-white-50 text-uppercase fw-bold small tracking-wider">Present Today</span>
                <div class="icon-bubble shadow">
                  <i class="fa-solid fa-user-check text-white fs-4"></i>
                </div>
              </div>
              <div class="mt-4">
                <h2 class="display-5 fw-bold text-white mb-1">{{ data().stats.present_today }}</h2>
                <p class="mb-0 text-white-50 small">
                  <i class="fa-solid fa-circle-check me-1"></i> 
                  Attendance rate: {{ getAttendanceRate() }}%
                </p>
              </div>
              <div class="bg-card-wave position-absolute"></div>
            </div>
          </div>

          <!-- Pending Leaves -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="stat-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between theme-amber position-relative overflow-hidden">
              <div class="d-flex align-items-center justify-content-between">
                <span class="text-white-50 text-uppercase fw-bold small tracking-wider">Leaves Queue</span>
                <div class="icon-bubble shadow">
                  <i class="fa-solid fa-hourglass-half text-white fs-4"></i>
                </div>
              </div>
              <div class="mt-4">
                <h2 class="display-5 fw-bold text-white mb-1">{{ data().stats.pending_leaves }}</h2>
                <p class="mb-0 text-white-50 small"><i class="fa-solid fa-envelope me-1"></i> Awaiting HR validation</p>
              </div>
              <div class="bg-card-wave position-absolute"></div>
            </div>
          </div>

          <!-- Net Payroll -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="stat-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between theme-purple position-relative overflow-hidden">
              <div class="d-flex align-items-center justify-content-between">
                <span class="text-white-50 text-uppercase fw-bold small tracking-wider">Payroll Outlay</span>
                <div class="icon-bubble shadow">
                  <i class="fa-solid fa-indian-rupee-sign text-white fs-4"></i>
                </div>
              </div>
              <div class="mt-4">
                <h2 class="display-5 fw-bold text-white mb-1">{{ formatCurrency(data().stats.total_payroll) }}</h2>
                <p class="mb-0 text-white-50 small"><i class="fa-solid fa-wallet me-1"></i> Total salaries disbursed</p>
              </div>
              <div class="bg-card-wave position-absolute"></div>
            </div>
          </div>
        </div>

        <!-- Tables Row -->
        <div class="row g-4">
          <!-- Left Table: Recent Leave Applications -->
          <div class="col-12 col-xl-8">
            <div class="card border-0 shadow-sm rounded-4 h-100">
              <div class="card-header bg-white border-0 py-3-5 px-4 d-flex align-items-center justify-content-between">
                <div>
                  <h5 class="fw-bold mb-0">Leave Applications</h5>
                  <p class="mb-0 text-muted small">Process requested timeoff submissions</p>
                </div>
                <span class="badge bg-warning bg-opacity-10 text-warning px-3 py-1.5 rounded-pill fw-bold small">
                  {{ data().stats.pending_leaves }} Pending
                </span>
              </div>
              <div class="card-body p-0">
                <div class="table-responsive">
                  <table class="table align-middle mb-0 custom-table">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Leave Type</th>
                        <th>Duration</th>
                        <th>Status</th>
                        <th>Reason</th>
                        <th class="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let leave of data().recent_leaves">
                        <td class="fw-bold">{{ leave.full_name }}</td>
                        <td>
                          <span class="badge bg-secondary bg-opacity-10 text-secondary rounded-pill py-1.5 px-3">
                            {{ leave.leave_type }}
                          </span>
                        </td>
                        <td class="small text-muted">
                          {{ formatDate(leave.start_date) }} - {{ formatDate(leave.end_date) }}
                        </td>
                        <td>
                          <span [class]="getLeaveStatusClass(leave.status)">
                            {{ leave.status }}
                          </span>
                        </td>
                        <td class="small text-muted text-truncate" style="max-width: 150px;" [title]="leave.reason">
                          {{ leave.reason || 'N/A' }}
                        </td>
                        <td class="text-end">
                          <button (click)="handleMockAction('Approved', leave.full_name)" class="btn btn-sm btn-success rounded-circle me-1 border-0 shadow-sm btn-action">
                            <i class="fa-solid fa-check fs-7"></i>
                          </button>
                          <button (click)="handleMockAction('Rejected', leave.full_name)" class="btn btn-sm btn-danger rounded-circle border-0 shadow-sm btn-action">
                            <i class="fa-solid fa-xmark fs-7"></i>
                          </button>
                        </td>
                      </tr>
                      <tr *ngIf="!data().recent_leaves || data().recent_leaves.length === 0">
                        <td colspan="6" class="text-center text-muted py-5">
                          <i class="fa-regular fa-folder-open fs-2 mb-2 d-block opacity-50"></i>
                          No recent leave applications.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Table: Recent Hires -->
          <div class="col-12 col-xl-4">
            <div class="card border-0 shadow-sm rounded-4 h-100">
              <div class="card-header bg-white border-0 py-3-5 px-4">
                <h5 class="fw-bold mb-0">Recent Registrations</h5>
                <p class="mb-0 text-muted small">Latest employees added to the workspace</p>
              </div>
              <div class="card-body px-4 py-0">
                <ul class="list-group list-group-flush">
                  <li class="list-group-item border-0 py-3 px-0 d-flex align-items-center justify-content-between" *ngFor="let emp of data().recent_employees">
                    <div class="d-flex align-items-center gap-3">
                      <div class="avatar-circle-sm">
                        {{ getInitials(emp.full_name) }}
                      </div>
                      <div>
                        <h6 class="mb-0 fw-bold">{{ emp.full_name }}</h6>
                        <span class="text-muted small">&#64;{{ emp.username }}</span>
                      </div>
                    </div>
                    <div class="text-end">
                      <span class="small text-muted d-block">{{ emp.phone || 'No phone' }}</span>
                      <span class="badge bg-light text-muted border py-1 rounded-pill small fw-semibold">
                        {{ formatDate(emp.created_at) }}
                      </span>
                    </div>
                  </li>
                  <li *ngIf="!data().recent_employees || data().recent_employees.length === 0" class="text-center text-muted py-5 list-group-item border-0">
                    No recent registrations.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ============================================== -->
      <!-- PROJECT MANAGER ROLE DASHBOARD                 -->
      <!-- ============================================== -->
      <div *ngIf="userRole() === 'Project Manager' && data()">
        <!-- Grid Stat Cards -->
        <div class="row g-4 mb-4">
          <!-- Active Projects -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="stat-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between theme-indigo position-relative overflow-hidden">
              <div class="d-flex align-items-center justify-content-between">
                <span class="text-white-50 text-uppercase fw-bold small tracking-wider">Active Projects</span>
                <div class="icon-bubble shadow">
                  <i class="fa-solid fa-folder-tree text-white fs-4"></i>
                </div>
              </div>
              <div class="mt-4">
                <h2 class="display-5 fw-bold text-white mb-1">{{ data().stats.active_projects }}</h2>
                <p class="mb-0 text-white-50 small"><i class="fa-solid fa-clock me-1"></i> Running project lifecycles</p>
              </div>
              <div class="bg-card-wave position-absolute"></div>
            </div>
          </div>

          <!-- Total Tasks -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="stat-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between theme-blue position-relative overflow-hidden">
              <div class="d-flex align-items-center justify-content-between">
                <span class="text-white-50 text-uppercase fw-bold small tracking-wider">Total Tasks</span>
                <div class="icon-bubble shadow">
                  <i class="fa-solid fa-list-check text-white fs-4"></i>
                </div>
              </div>
              <div class="mt-4">
                <h2 class="display-5 fw-bold text-white mb-1">{{ data().stats.total_tasks }}</h2>
                <p class="mb-0 text-white-50 small"><i class="fa-solid fa-circle-info me-1"></i> Task catalog size</p>
              </div>
              <div class="bg-card-wave position-absolute"></div>
            </div>
          </div>

          <!-- Pending Tasks -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="stat-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between theme-rose position-relative overflow-hidden">
              <div class="d-flex align-items-center justify-content-between">
                <span class="text-white-50 text-uppercase fw-bold small tracking-wider">Pending Tasks</span>
                <div class="icon-bubble shadow">
                  <i class="fa-solid fa-spinner text-white fs-4"></i>
                </div>
              </div>
              <div class="mt-4">
                <h2 class="display-5 fw-bold text-white mb-1">{{ data().stats.pending_tasks }}</h2>
                <p class="mb-0 text-white-50 small"><i class="fa-solid fa-triangle-exclamation me-1"></i> Action items pending</p>
              </div>
              <div class="bg-card-wave position-absolute"></div>
            </div>
          </div>

          <!-- Total Hours -->
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="stat-card p-4 rounded-4 shadow-sm border-0 h-100 d-flex flex-column justify-content-between theme-emerald position-relative overflow-hidden">
              <div class="d-flex align-items-center justify-content-between">
                <span class="text-white-50 text-uppercase fw-bold small tracking-wider">Hours Logged</span>
                <div class="icon-bubble shadow">
                  <i class="fa-solid fa-business-time text-white fs-4"></i>
                </div>
              </div>
              <div class="mt-4">
                <h2 class="display-5 fw-bold text-white mb-1">{{ data().stats.total_hours }} hrs</h2>
                <p class="mb-0 text-white-50 small"><i class="fa-solid fa-chart-pie me-1"></i> Aggregated timesheet logs</p>
              </div>
              <div class="bg-card-wave position-absolute"></div>
            </div>
          </div>
        </div>

        <!-- PM Tables -->
        <div class="row g-4">
          <!-- Active Projects Table -->
          <div class="col-12 col-xl-7">
            <div class="card border-0 shadow-sm rounded-4 h-100">
              <div class="card-header bg-white border-0 py-3-5 px-4">
                <h5 class="fw-bold mb-0">Active Projects</h5>
                <p class="mb-0 text-muted small">Ongoing high-level business initiatives</p>
              </div>
              <div class="card-body p-0">
                <div class="table-responsive">
                  <table class="table align-middle mb-0 custom-table">
                    <thead>
                      <tr>
                        <th>Project Name</th>
                        <th>Timeline</th>
                        <th>Status</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let proj of data().active_projects_list">
                        <td class="fw-bold text-primary">{{ proj.name }}</td>
                        <td class="small text-muted">
                          {{ formatDate(proj.start_date) }} - {{ formatDate(proj.end_date) }}
                        </td>
                        <td>
                          <span class="badge bg-success bg-opacity-10 text-success py-1.5 px-3 rounded-pill fw-bold small">
                            {{ proj.status }}
                          </span>
                        </td>
                        <td class="small text-muted text-truncate" style="max-width: 250px;" [title]="proj.description">
                          {{ proj.description || 'No description provided' }}
                        </td>
                      </tr>
                      <tr *ngIf="!data().active_projects_list || data().active_projects_list.length === 0">
                        <td colspan="4" class="text-center text-muted py-5">
                          <i class="fa-regular fa-folder-open fs-2 mb-2 d-block opacity-50"></i>
                          No active projects found.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- Recent Task Assignments -->
          <div class="col-12 col-xl-5">
            <div class="card border-0 shadow-sm rounded-4 h-100">
              <div class="card-header bg-white border-0 py-3-5 px-4 d-flex align-items-center justify-content-between">
                <div>
                  <h5 class="fw-bold mb-0">Task Assignments</h5>
                  <p class="mb-0 text-muted small">Recent sprint task assignments</p>
                </div>
                <span class="badge bg-rose bg-opacity-10 text-rose px-3 py-1.5 rounded-pill fw-bold small">
                  {{ data().stats.pending_tasks }} Pending
                </span>
              </div>
              <div class="card-body p-0">
                <div class="table-responsive">
                  <table class="table align-middle mb-0 custom-table">
                    <thead>
                      <tr>
                        <th>Task Name</th>
                        <th>Project</th>
                        <th>Assignee</th>
                        <th>Due Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let task of data().recent_tasks">
                        <td class="fw-bold small">{{ task.title }}</td>
                        <td class="small text-muted">{{ task.project_name }}</td>
                        <td>
                          <span class="badge bg-light text-dark border rounded-pill py-1 px-2.5 small fw-semibold">
                            {{ task.assigned_to_name || 'Unassigned' }}
                          </span>
                        </td>
                        <td class="small text-muted">{{ formatDate(task.due_date) }}</td>
                        <td>
                          <span [class]="getTaskStatusClass(task.status)">
                            {{ task.status }}
                          </span>
                        </td>
                      </tr>
                      <tr *ngIf="!data().recent_tasks || data().recent_tasks.length === 0">
                        <td colspan="5" class="text-center text-muted py-5">
                          <i class="fa-regular fa-folder-open fs-2 mb-2 d-block opacity-50"></i>
                          No task assignments.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading Template -->
    <ng-template #loadingTpl>
      <div class="d-flex flex-column align-items-center justify-content-center min-vh-75 gap-3">
        <div class="spinner-grow text-primary" style="width: 3.5rem; height: 3.5rem;" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <h5 class="text-muted fw-bold mb-0">Assembling administrative widgets...</h5>
      </div>
    </ng-template>
  `,
  styles: [`
    .dashboard-container {
      font-family: 'Outfit', -apple-system, sans-serif;
      animation: fadeIn 0.4s ease-out forwards;
    }

    .min-vh-75 {
      min-height: 75vh;
    }

    .welcome-banner {
      background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%);
      border-radius: 1.25rem;
    }

    .welcome-glow {
      top: -50%;
      right: -20%;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.3) 0%, rgba(0,0,0,0) 70%);
      pointer-events: none;
    }

    .welcome-graphic {
      margin-right: 2rem;
    }

    .z-index-1 {
      position: relative;
      z-index: 1;
    }

    /* Stat Cards Styling */
    .stat-card {
      height: 170px;
      color: #ffffff;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .stat-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1) !important;
    }

    .theme-blue { background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); }
    .theme-emerald { background: linear-gradient(135deg, #059669 0%, #047857 100%); }
    .theme-amber { background: linear-gradient(135deg, #d97706 0%, #b45309 100%); }
    .theme-purple { background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%); }
    .theme-indigo { background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%); }
    .theme-rose { background: linear-gradient(135deg, #e11d48 0%, #be123c 100%); }

    .icon-bubble {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(10px);
    }

    .bg-card-wave {
      bottom: -30px;
      right: -30px;
      width: 130px;
      height: 130px;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, rgba(255,255,255,0) 70%);
      pointer-events: none;
      border-radius: 50%;
    }

    /* Avatar & initials */
    .avatar-circle-sm {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
      color: white;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
    }

    /* Custom tables */
    .py-3-5 {
      padding-top: 1rem;
      padding-bottom: 1rem;
    }

    .custom-table {
      border-collapse: separate;
      border-spacing: 0;
      width: 100%;
    }

    .custom-table th {
      background-color: #f8fafc;
      color: #64748b;
      font-weight: bold;
      text-transform: uppercase;
      font-size: 0.75rem;
      letter-spacing: 0.5px;
      padding: 12px 20px;
      border-bottom: 1px solid rgba(0,0,0,0.05);
    }

    .custom-table td {
      padding: 14px 20px;
      border-bottom: 1px solid rgba(0,0,0,0.04);
      color: #334155;
    }

    .custom-table tr:last-child td {
      border-bottom: none;
    }

    .custom-table tr {
      transition: background-color 0.2s ease;
    }

    .custom-table tr:hover {
      background-color: #f1f5f9;
    }

    .btn-action {
      width: 32px;
      height: 32px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .btn-action:hover {
      transform: scale(1.1);
    }

    .text-rose {
      color: #be123c;
    }

    .text-primary-light {
      color: #818cf8;
    }

    /* Keyframes */
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private adminService = inject(AdminService);
  private authService = inject(AuthService);

  currentUser = this.authService.currentUser;
  isLoading = signal(true);
  errorMsg = signal('');
  data = signal<any>(null);

  ngOnInit() {
    this.fetchDashboard();
  }

  fetchDashboard() {
    this.isLoading.set(true);
    this.errorMsg.set('');

    this.adminService.getDashboardData().subscribe({
      next: (res) => {
        this.data.set(res);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.errorMsg.set(err?.error?.detail || 'An error occurred while loading dashboard statistics.');
        this.isLoading.set(false);
      }
    });
  }

  userRole() {
    return this.currentUser()?.role || '';
  }

  getAttendanceRate(): number {
    const total = this.data()?.stats.total_employees || 0;
    const present = this.data()?.stats.present_today || 0;
    if (total === 0) return 0;
    return Math.round((present / total) * 100);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  }

  getInitials(name: string): string {
    if (!name) return 'EE';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }

  getLeaveStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'badge bg-success bg-opacity-10 text-success py-1.5 px-3 rounded-pill fw-bold small';
      case 'rejected':
        return 'badge bg-danger bg-opacity-10 text-danger py-1.5 px-3 rounded-pill fw-bold small';
      case 'pending':
      default:
        return 'badge bg-warning bg-opacity-10 text-warning py-1.5 px-3 rounded-pill fw-bold small';
    }
  }

  getTaskStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'done':
        return 'badge bg-success bg-opacity-10 text-success py-1.5 px-3 rounded-pill fw-bold small';
      case 'in progress':
      case 'doing':
        return 'badge bg-primary bg-opacity-10 text-primary py-1.5 px-3 rounded-pill fw-bold small';
      case 'to do':
      default:
        return 'badge bg-secondary bg-opacity-10 text-secondary py-1.5 px-3 rounded-pill fw-bold small';
    }
  }

  handleMockAction(action: string, employeeName: string) {
    alert(`Mock HR Action: Leave request of "${employeeName}" has been successfully ${action}!`);
    // Decrement pending count visually for demo wow effect
    const currentData = this.data();
    if (currentData && currentData.stats.pending_leaves > 0) {
      currentData.stats.pending_leaves -= 1;
      this.data.set({ ...currentData });
    }
  }
}
