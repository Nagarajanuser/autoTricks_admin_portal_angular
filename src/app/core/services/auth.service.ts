import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  private tokenKey = 'adminAuthToken';
  
  isAuthenticated = signal<boolean>(this.hasToken());
  currentUser = signal<any>(this.getCurrentUserFromToken());

  login(credentials: any) {
    return this.http.post<{access_token: string}>('http://localhost:8000/api/v1/auth/login', credentials).pipe(
      tap(response => {
        if (response && response.access_token) {
          const decoded = this.decodeToken(response.access_token);
          if (decoded && (decoded.role === 'HR' || decoded.role === 'Project Manager')) {
            localStorage.setItem(this.tokenKey, response.access_token);
            this.isAuthenticated.set(true);
            this.currentUser.set(decoded);
            this.router.navigate(['/dashboard']);
          } else {
            throw new Error('Access denied. Admin portal requires HR or Project Manager role.');
          }
        }
      })
    );
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private hasToken(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  private getCurrentUserFromToken(): any {
    const token = this.getToken();
    if (token) {
      return this.decodeToken(token);
    }
    return null;
  }

  private decodeToken(token: string): any {
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(decodeURIComponent(atob(payload).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join('')));
      }
    } catch (e) {
      console.error('Error decoding token', e);
    }
    return null;
  }
}
