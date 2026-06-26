import { Injectable, signal, computed, inject } from '@angular/core';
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

const SESSION_KEY = 'trade-master-session';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly db = inject(DbService);
  private readonly router = inject(Router);

  readonly userId = signal<string | null>(this.loadSession());
  readonly isAuthenticated = computed(() => !!this.userId());
  readonly currentUser = computed(() => {
    const id = this.userId();
    return id ? this.db.users().find((u) => u.id === id) ?? null : null;
  });

  login(credentials: LoginCredentials): boolean {
    const user = this.db.users().find((u) => u.email === credentials.email);
    if (!user || user.passwordHash !== credentials.password) {
      return false;
    }
    this.setSession(user.id);
    return true;
  }

  register(data: RegisterData): User | null {
    const existing = this.db.users().some((u) => u.email === data.email);
    if (existing) return null;

    const now = new Date().toISOString();
    const user = this.db.add<User>('users', {
      email: data.email,
      passwordHash: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      baseCurrency: 'USD',
      riskProfile: 'moderate',
      timezone: 'America/New_York',
      role: 'trader',
    } as Omit<User, 'id' | 'createdAt' | 'updatedAt'>);

    this.db.add<Portfolio>('portfolios', {
      userId: user.id,
      name: 'Main Trading Portfolio',
      description: 'Default portfolio',
      baseCurrency: 'USD',
      initialEquity: 100000,
    } as Omit<Portfolio, 'id' | 'createdAt' | 'updatedAt'>);

    this.setSession(user.id);
    return user;
  }

  logout(): void {
    this.userId.set(null);
    localStorage.removeItem(SESSION_KEY);
    void this.router.navigate(['/login']);
  }

  private setSession(id: string): void {
    this.userId.set(id);
    localStorage.setItem(SESSION_KEY, id);
  }

  private loadSession(): string | null {
    try {
      return localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  }
}
