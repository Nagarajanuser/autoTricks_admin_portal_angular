import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login.component';
import { MainLayoutComponent } from './layout/main-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        component: DashboardComponent
      },
      // HR Subroutes mapped to Dashboard Component for unified view
      {
        path: 'employees',
        component: DashboardComponent
      },
      {
        path: 'leaves',
        component: DashboardComponent
      },
      {
        path: 'payroll',
        component: DashboardComponent
      },
      // PM Subroutes mapped to Dashboard Component for unified view
      {
        path: 'projects',
        component: DashboardComponent
      },
      {
        path: 'tasks',
        component: DashboardComponent
      },
      {
        path: 'timesheets',
        component: DashboardComponent
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
