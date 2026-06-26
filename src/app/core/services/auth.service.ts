import { Injectable, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DbService } from './db.service';
import { Portfolio, User } from '../models';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly db = inject(DbService);
  private readonly router = inject(Router);

  readonly userId = this.db.activeUserId;
  readonly isAuthenticated = computed(() => !!this.userId());
  readonly currentUser = this.db.currentUser;

  login(credentials: LoginCredentials): boolean {
    const user = this.db.users().find((u) => u.email === credentials.email);
    if (!user || user.passwordHash !== credentials.password) {
      return false;
    }
    this.db.setActiveUser(user.id);
    return true;
  }

  register(data: RegisterData): void {
    const existing = this.db.users().some((u) => u.email === data.email);
    if (existing) return;

    this.db
      .add<User>('users', {
        email: data.email,
        passwordHash: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        baseCurrency: 'USD',
        riskProfile: 'moderate',
        timezone: 'America/New_York',
        role: 'trader',
      } as Omit<User, 'id' | 'createdAt' | 'updatedAt'>)
      .subscribe((user) => {
        this.db
          .add<Portfolio>('portfolios', {
            userId: user.id,
            name: 'Main Trading Portfolio',
            description: 'Default portfolio',
            baseCurrency: 'USD',
            initialEquity: 100000,
          } as Omit<Portfolio, 'id' | 'createdAt' | 'updatedAt'>)
          .subscribe(() => {
            this.db.setActiveUser(user.id);
            void this.router.navigate(['/dashboard']);
          });
      });
  }

  logout(): void {
    this.db.setActiveUser(null);
    void this.router.navigate(['/login']);
  }
}
