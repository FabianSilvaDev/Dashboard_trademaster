import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, CurrencyPipe, PercentPipe, UpperCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { DbService } from '../../core/services/db.service';
import { Asset, Operation, OperationType } from '../../core/models';

interface NewOperationForm {
  assetSymbol: string;
  type: OperationType;
  entryPrice: number | null;
  exitPrice: number | null;
  resultDollar: number | null;
  resultPercent: number | null;
  outcome: 'win' | 'loss' | 'breakeven';
  entryDate: Date | null;
}

@Component({
  selector: 'app-operations',
  standalone: true,
  imports: [
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    DatePipe,
    CurrencyPipe,
    PercentPipe,
    UpperCasePipe,
  ],
  templateUrl: './operations.component.html',
  styleUrl: './operations.component.scss',
})
export class OperationsComponent {
  private readonly db = inject(DbService);

  readonly showForm = signal(false);

  readonly assets = computed((): Asset[] => {
    const portfolio = this.db.currentPortfolio();
    if (!portfolio) return [];
    return this.db.assets().filter((a) => a.portfolioId === portfolio.id);
  });

  readonly operations = computed(() =>
    [...this.db.userEntities(this.db.operations())].sort(
      (a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime(),
    ),
  );

  readonly calculatedResultPercent = computed(() => {
    const entry = Number(this.newOperation.entryPrice ?? 0);
    const exit = Number(this.newOperation.exitPrice ?? 0);
    if (entry <= 0 || exit <= 0) return 0;

    const isBuy = this.newOperation.type === 'buy';
    const rawPercent = isBuy ? ((exit - entry) / entry) * 100 : ((entry - exit) / entry) * 100;

    if (this.newOperation.outcome === 'breakeven') return 0;

    const sign = this.newOperation.outcome === 'loss' ? -1 : 1;
    return Math.abs(rawPercent) * sign;
  });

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

  newOperation: NewOperationForm = {
    assetSymbol: '',
    type: 'buy',
    entryPrice: null,
    exitPrice: null,
    resultDollar: null,
    resultPercent: null,
    outcome: 'win',
    entryDate: new Date(),
  };

  openForm(): void {
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.resetForm();
  }

  resetForm(): void {
    this.newOperation = {
      assetSymbol: '',
      type: 'buy',
      entryPrice: null,
      exitPrice: null,
      resultDollar: null,
      resultPercent: null,
      outcome: 'win',
      entryDate: new Date(),
    };
  }

  addOperation(): void {
    const user = this.db.currentUser();
    const portfolio = this.db.currentPortfolio();
    if (!user || !portfolio) return;

    const assetSymbol = this.newOperation.assetSymbol.trim().toUpperCase();
    if (!assetSymbol) return;

    let resultDollar = Number(this.newOperation.resultDollar ?? 0);
    if (this.newOperation.outcome === 'breakeven') {
      resultDollar = 0;
    } else if (this.newOperation.outcome === 'loss' && resultDollar > 0) {
      resultDollar = resultDollar * -1;
    }

    const resultPercent = this.calculatedResultPercent();
    const entryDate = this.newOperation.entryDate
      ? new Date(this.newOperation.entryDate).toISOString()
      : new Date().toISOString();

    const type = this.newOperation.type.toLowerCase() as OperationType;

    const operation: Omit<
      Operation,
      'id' | 'createdAt' | 'updatedAt'
    > = {
      userId: user.id,
      portfolioId: portfolio.id,
      assetId: assetSymbol,
      type,
      market: assetSymbol,
      strategy: '',
      entryPrice: Number(this.newOperation.entryPrice ?? 0),
      exitPrice: this.newOperation.exitPrice ? Number(this.newOperation.exitPrice) : undefined,
      stopLoss: 0,
      takeProfit: 0,
      riskPercent: 0,
      positionSize: 0,
      resultDollar,
      resultPercent,
      status: 'closed',
      entryDate,
      exitDate: entryDate,
      notes: '',
    };

    this.db.add('operations', operation).subscribe({
      next: () => {
        this.showForm.set(false);
        this.resetForm();
      },
      error: (err) => console.error('Failed to add operation', err),
    });
  }

  getAssetName(assetId: string): string {
    const asset = this.assets().find((a) => a.id === assetId);
    return asset ? `${asset.symbol} — ${asset.name}` : assetId;
  }

  getOutcomeLabel(operation: Operation): string {
    if (operation.status !== 'closed') return 'Open';
    if (operation.resultDollar > 0) return 'Ganada';
    if (operation.resultDollar < 0) return 'Perdida';
    return 'Breakeven';
  }

  getOutcomeClass(operation: Operation): string {
    if (operation.status !== 'closed') return 'open';
    if (operation.resultDollar > 0) return 'win';
    if (operation.resultDollar < 0) return 'loss';
    return 'breakeven';
  }
}
