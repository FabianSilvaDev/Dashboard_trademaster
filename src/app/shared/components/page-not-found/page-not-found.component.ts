import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-page-not-found',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatButtonModule],
  template: `
    <div class="not-found-container">
      <mat-card class="not-found-card" appearance="outlined">
        <mat-card-header>
          <mat-card-title class="not-found-title">404</mat-card-title>
          <mat-card-subtitle>Page not found</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <p>The page you are looking for does not exist.</p>
          <a mat-flat-button color="primary" routerLink="/dashboard">Go to Dashboard</a>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .not-found-container {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        padding: 1rem;
        background: #f8fafc;
      }
      .not-found-card {
        max-width: 400px;
        width: 100%;
        border-radius: 24px;
        text-align: center;
        padding: 1rem;
      }
      .not-found-title {
        font-size: 4rem;
        font-weight: 700;
        color: var(--mat-sys-primary);
      }
    `,
  ],
})
export class PageNotFoundComponent {}
