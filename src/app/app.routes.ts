import { Routes } from '@angular/router';
import { MainLayoutComponent } from './shared/layout';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { PortfolioComponent } from './features/portfolio/portfolio.component';
import { OperationsComponent } from './features/operations/operations.component';
import { TradeReviewComponent } from './features/trade-review/trade-review.component';
import { AnalyticsComponent } from './features/analytics/analytics.component';
import { CalendarComponent } from './features/calendar/calendar.component';
import { TasksComponent } from './features/tasks/tasks.component';
import { ProfileComponent } from './features/profile/profile.component';
import { PageNotFoundComponent } from './shared/components';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'portfolio', component: PortfolioComponent },
      { path: 'operations', component: OperationsComponent },
      { path: 'trade-review', component: TradeReviewComponent },
      { path: 'analytics', component: AnalyticsComponent },
      { path: 'calendar', component: CalendarComponent },
      { path: 'tasks', component: TasksComponent },
      { path: 'profile', component: ProfileComponent },
    ],
  },
  { path: '**', component: PageNotFoundComponent },
];
