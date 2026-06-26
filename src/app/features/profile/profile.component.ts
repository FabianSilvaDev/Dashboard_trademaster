import { Component, computed, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { DbService } from '../../core/services/db.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [MatCardModule, MatListModule, MatIconModule, TitleCasePipe],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent {
  private readonly db = inject(DbService);

  readonly user = this.db.currentUser;
}
