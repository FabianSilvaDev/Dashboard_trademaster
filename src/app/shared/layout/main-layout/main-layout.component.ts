import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { DbService } from '../../../core/services/db.service';
import { AuthService } from '../../../core/services/auth.service';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
  { label: 'Portfolio', route: '/portfolio', icon: 'pie_chart' },
  { label: 'Operations', route: '/operations', icon: 'swap_horiz' },
  { label: 'Analytics', route: '/analytics', icon: 'show_chart' },
  { label: 'Calendar', route: '/calendar', icon: 'calendar_today' },
  { label: 'Tasks', route: '/tasks', icon: 'check_circle' },
  { label: 'Profile', route: '/profile', icon: 'account_circle' },
];

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatMenuModule,
    MatBadgeModule,
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss',
})
export class MainLayoutComponent {
  private readonly db = inject(DbService);
  private readonly auth = inject(AuthService);

  readonly isExpanded = signal(true);
  readonly isMobile = signal(false);
  readonly navItems = signal(NAV_ITEMS);

  readonly userName = computed(() => {
    const user = this.db.currentUser();
    return user ? `${user.firstName} ${user.lastName}` : 'Trader';
  });

  readonly unreadNotifications = computed(
    () => this.db.userEntities(this.db.notifications()).filter((n) => !n.read).length,
  );

  logout(): void {
    this.auth.logout();
  }

  readonly currentYear = new Date().getFullYear();

  toggleSidenav(): void {
    this.isExpanded.update((v) => !v);
  }

  resetData(): void {
    this.db.resetToSeed().subscribe();
  }
}
