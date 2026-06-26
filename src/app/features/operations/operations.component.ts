import { Component, computed, inject } from '@angular/core';
import { DatePipe, CurrencyPipe, PercentPipe, UpperCasePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { DbService } from '../../core/services/db.service';
import { Operation } from '../../core/models';

@Component({
  selector: 'app-operations',
  standalone: true,
  imports: [MatCardModule, MatTableModule, MatChipsModule, DatePipe, CurrencyPipe, PercentPipe, UpperCasePipe],
  templateUrl: './operations.component.html',
  styleUrl: './operations.component.scss',
})
export class OperationsComponent {
  private readonly db = inject(DbService);

  readonly operations = computed(() =>
    [...this.db.userEntities(this.db.operations())].sort(
      (a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime(),
    ),
  );
  readonly displayedColumns: (keyof Operation | 'actions')[] = [
    'assetId',
    'type',
    'entryPrice',
    'exitPrice',
    'resultDollar',
    'resultPercent',
    'status',
    'entryDate',
  ];
}
