import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import {
  Asset,
  Attachment,
  CalendarEvent,
  Currency,
  Notification,
  Operation,
  Portfolio,
  Review,
  Settings,
  Strategy,
  Task,
  User,
} from '../models';

export interface AppDatabase {
  users: User[];
  portfolios: Portfolio[];
  assets: Asset[];
  operations: Operation[];
  reviews: Review[];
  strategies: Strategy[];
  tasks: Task[];
  calendar: CalendarEvent[];
  currencies: Currency[];
  attachments: Attachment[];
  notifications: Notification[];
  settings: Settings[];
}

const API_BASE = 'http://localhost:3000/api';
const SESSION_KEY = 'trade-master-session';

@Injectable({
  providedIn: 'root',
})
export class DbService {
  private readonly http = inject(HttpClient);

  readonly users = signal<User[]>([]);
  readonly portfolios = signal<Portfolio[]>([]);
  readonly assets = signal<Asset[]>([]);
  readonly operations = signal<Operation[]>([]);
  readonly reviews = signal<Review[]>([]);
  readonly strategies = signal<Strategy[]>([]);
  readonly tasks = signal<Task[]>([]);
  readonly calendar = signal<CalendarEvent[]>([]);
  readonly currencies = signal<Currency[]>([]);
  readonly attachments = signal<Attachment[]>([]);
  readonly notifications = signal<Notification[]>([]);
  readonly settings = signal<Settings[]>([]);

  readonly activeUserId = signal<string | null>(this.loadSession());

  readonly currentUser = computed(() => {
    const id = this.activeUserId();
    return id ? this.users().find((u) => u.id === id) ?? null : null;
  });

  readonly currentPortfolio = computed(() => {
    const user = this.currentUser();
    if (!user) return null;
    return this.portfolios().find((p) => p.userId === user.id) ?? null;
  });

  private readonly stores: Record<keyof AppDatabase, ReturnType<typeof signal>> = {
    users: this.users,
    portfolios: this.portfolios,
    assets: this.assets,
    operations: this.operations,
    reviews: this.reviews,
    strategies: this.strategies,
    tasks: this.tasks,
    calendar: this.calendar,
    currencies: this.currencies,
    attachments: this.attachments,
    notifications: this.notifications,
    settings: this.settings,
  };

  initialize(): Observable<AppDatabase> {
    return this.http.get<AppDatabase>(`${API_BASE}/db`).pipe(
      tap((db) => this.applyDatabase(db)),
      catchError((err) => {
        console.error('Failed to load database from backend', err);
        return of({} as AppDatabase);
      }),
    );
  }

  setActiveUser(id: string | null): void {
    this.activeUserId.set(id);
    if (id) {
      localStorage.setItem(SESSION_KEY, id);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }

  userEntities<T extends { userId: string }>(entities: T[]): T[] {
    const userId = this.currentUser()?.id;
    return userId ? entities.filter((e) => e.userId === userId) : entities;
  }

  add<T extends { id: string; createdAt: string; updatedAt: string }>(
    table: keyof AppDatabase,
    item: Omit<T, 'id' | 'createdAt' | 'updatedAt'>,
  ): Observable<T> {
    return this.http.post<T>(`${API_BASE}/${table}`, item as Record<string, unknown>).pipe(
      tap((created) => {
        const current = this.stores[table]() as T[];
        this.stores[table].set([...current, created]);
      }),
    );
  }

  update<T extends { id: string; updatedAt: string }>(
    table: keyof AppDatabase,
    id: string,
    changes: Partial<T>,
  ): Observable<T | null> {
    return this.http.patch<T>(`${API_BASE}/${table}/${id}`, changes as Record<string, unknown>).pipe(
      tap((updated) => {
        const current = this.stores[table]() as T[];
        const index = current.findIndex((x: T) => x.id === id);
        if (index === -1) return;
        const next = [...current];
        next[index] = updated;
        this.stores[table].set(next);
      }),
      catchError(() => of(null)),
    );
  }

  delete(table: keyof AppDatabase, id: string): Observable<boolean> {
    return this.http.delete<void>(`${API_BASE}/${table}/${id}`).pipe(
      map(() => true),
      tap(() => {
        const current = this.stores[table]() as { id: string }[];
        this.stores[table].set(current.filter((x) => x.id !== id));
      }),
      catchError(() => of(false)),
    );
  }

  exportDatabase(): string {
    return JSON.stringify(this.collectDatabase(), null, 2);
  }

  importDatabase(json: string): boolean {
    try {
      const parsed = JSON.parse(json) as AppDatabase;
      this.applyDatabase(parsed);
      this.http.post<AppDatabase>(`${API_BASE}/db`, parsed).subscribe({
        error: (err) => console.error('Failed to import database to backend', err),
      });
      return true;
    } catch (e) {
      console.error('Invalid database JSON', e);
      return false;
    }
  }

  resetToSeed(): Observable<AppDatabase> {
    return this.initialize();
  }

  private collectDatabase(): AppDatabase {
    const db = {} as AppDatabase;
    for (const key of Object.keys(this.stores) as Array<keyof AppDatabase>) {
      (db as unknown as Record<string, unknown>)[key] = this.stores[key]();
    }
    return db;
  }

  private applyDatabase(db: AppDatabase): void {
    for (const key of Object.keys(this.stores) as Array<keyof AppDatabase>) {
      const data = (db as unknown as Record<string, unknown>)[key];
      this.stores[key].set(Array.isArray(data) ? data : []);
    }
  }

  private loadSession(): string | null {
    try {
      return localStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  }
}
