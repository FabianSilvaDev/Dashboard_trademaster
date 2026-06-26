import { Component, computed, inject } from '@angular/core';
import { DatePipe, TitleCasePipe, UpperCasePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { DbService } from '../../core/services/db.service';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [MatCardModule, MatListModule, MatChipsModule, DatePipe, TitleCasePipe, UpperCasePipe],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.scss',
})
export class CalendarComponent {
  private readonly db = inject(DbService);

  readonly events = computed(() =>
    [...this.db.userEntities(this.db.calendar())].sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
    ),
  );
}
