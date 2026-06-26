import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Observable, of } from 'rxjs';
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

const STORAGE_KEY = 'trade-master-db';
const SESSION_KEY = 'trade-master-session';
const SEED_BASE = 'app/db';

const seedFiles: Record<keyof AppDatabase, string> = {
  users: `${SEED_BASE}/users.json`,
  portfolios: `${SEED_BASE}/portfolios.json`,
  assets: `${SEED_BASE}/assets.json`,
  operations: `${SEED_BASE}/operations.json`,
  reviews: `${SEED_BASE}/reviews.json`,
  strategies: `${SEED_BASE}/strategies.json`,
  tasks: `${SEED_BASE}/tasks.json`,
  calendar: `${SEED_BASE}/calendar.json`,
  currencies: `${SEED_BASE}/currencies.json`,
  attachments: `${SEED_BASE}/attachments.json`,
  notifications: `${SEED_BASE}/notifications.json`,
  settings: `${SEED_BASE}/settings.json`,
};

function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function isoNow(): string {
  return new Date().toISOString();
}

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
    const stored = this.loadFromStorage();
    if (stored) {
      this.applyDatabase(stored);
      return of(stored);
    }

    const requests = Object.entries(seedFiles).map(([key, path]) =>
      this.http.get<unknown>(path).pipe(
        catchError((err) => {
          console.warn(`Failed to load seed ${path}`, err);
          return of([]);
        }),
        map((data) => [key, Array.isArray(data) ? data : []] as const),
      ),
    );

    return forkJoin(requests).pipe(
      map((entries) => {
        const db = {} as AppDatabase;
        for (const [key, value] of entries) {
          (db as unknown as Record<string, unknown>)[key] = value;
        }
        return db;
      }),
      tap((db) => {
        this.applyDatabase(db);
        this.saveToStorage(db);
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
  ): T {
    const now = isoNow();
    const newItem = {
      ...item,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    } as T;
    const current = this.stores[table]() as T[];
    this.stores[table].set([...current, newItem]);
    this.persist();
    return newItem;
  }

  update<T extends { id: string; updatedAt: string }>(
    table: keyof AppDatabase,
    id: string,
    changes: Partial<T>,
  ): T | null {
    const current = this.stores[table]() as T[];
    const index = current.findIndex((x) => x.id === id);
    if (index === -1) return null;

    const updated = { ...current[index], ...changes, updatedAt: isoNow() } as T;
    const next = [...current];
    next[index] = updated;
    this.stores[table].set(next);
    this.persist();
    return updated;
  }

  delete(table: keyof AppDatabase, id: string): boolean {
    const current = this.stores[table]() as { id: string }[];
    const next = current.filter((x) => x.id !== id);
    if (next.length === current.length) return false;
    this.stores[table].set(next);
    this.persist();
    return true;
  }

  exportDatabase(): string {
    return JSON.stringify(this.collectDatabase(), null, 2);
  }

  importDatabase(json: string): boolean {
    try {
      const parsed = JSON.parse(json) as AppDatabase;
      this.applyDatabase(parsed);
      this.saveToStorage(parsed);
      return true;
    } catch (e) {
      console.error('Invalid database JSON', e);
      return false;
    }
  }

  resetToSeed(): Observable<AppDatabase> {
    localStorage.removeItem(STORAGE_KEY);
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

  private persist(): void {
    this.saveToStorage(this.collectDatabase());
  }

  private saveToStorage(db: AppDatabase): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.error('Failed to persist database', e);
    }
  }

  private loadFromStorage(): AppDatabase | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AppDatabase) : null;
    } catch (e) {
      console.error('Failed to load database from storage', e);
      return null;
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
