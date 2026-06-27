import { Component, computed, inject, signal, effect, viewChild, ElementRef } from '@angular/core';
import { CurrencyPipe, DecimalPipe, PercentPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ApexAxisChartSeries } from 'ng-apexcharts';
import { DbService } from '../../core/services/db.service';
import { ChartWrapperComponent } from '../../shared/components';
import { Portfolio } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, MatIconModule, CurrencyPipe, DecimalPipe, PercentPipe, ChartWrapperComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})

export class DashboardComponent {
  private readonly db = inject(DbService);

  readonly isEditingBalance = signal(false);
  readonly editBalanceValue = signal(0);
  readonly balanceInput = viewChild.required<ElementRef<HTMLInputElement>>('balanceInput');

  readonly isEditingPortfolio = signal(false);
  readonly editPortfolioValue = signal(0);
  readonly portfolioInput = viewChild.required<ElementRef<HTMLInputElement>>('portfolioInput');

  constructor() {
    effect(() => {
      if (this.isEditingBalance()) {
        queueMicrotask(() => this.balanceInput().nativeElement.focus());
      }
    });

    effect(() => {
      if (this.isEditingPortfolio()) {
        queueMicrotask(() => this.portfolioInput().nativeElement.focus());
      }
    });

    effect(() => {
      const portfolio = this.portfolio();
      const ops = this.operations();
      const closed = this.closedPnl();
      console.log('[Dashboard] portfolio:', portfolio?.id, 'operations:', ops.length, 'closedPnl:', closed);
    });
  }

  enableBalanceEdit(): void {
    this.editBalanceValue.set(this.portfolio()?.initialEquity ?? 0);
    this.isEditingBalance.set(true);
  }

  cancelBalanceEdit(): void {
    this.isEditingBalance.set(false);
  }

  saveBalanceEdit(): void {
    if (!this.isEditingBalance()) return;

    const portfolio = this.portfolio();
    if (!portfolio) {
      this.isEditingBalance.set(false);
      return;
    }

    const newBalance = this.editBalanceValue();
    if (isNaN(newBalance)) {
      this.isEditingBalance.set(false);
      return;
    }

    this.db.update<Portfolio>('portfolios', portfolio.id, { initialEquity: newBalance }).subscribe({
      next: (updatedPortfolio) => {
        if (!updatedPortfolio) {
          console.error('Failed to update balance.');
        }
      },
      error: (err) => {
        console.error('Error updating balance:', err);
      },
    });

    this.isEditingBalance.set(false);
  }

  enablePortfolioEdit(): void {
    const portfolio = this.portfolio();
    const base = portfolio?.portfolioValue ?? portfolio?.initialEquity ?? 0;
    this.editPortfolioValue.set(base);
    this.isEditingPortfolio.set(true);
  }

  cancelPortfolioEdit(): void {
    this.isEditingPortfolio.set(false);
  }

  savePortfolioEdit(): void {
    if (!this.isEditingPortfolio()) return;

    const portfolio = this.portfolio();
    if (!portfolio) {
      this.isEditingPortfolio.set(false);
      return;
    }

    const newPortfolioValue = this.editPortfolioValue();
    if (isNaN(newPortfolioValue)) {
      this.isEditingPortfolio.set(false);
      return;
    }

    this.db.update<Portfolio>('portfolios', portfolio.id, { portfolioValue: newPortfolioValue }).subscribe({
      next: (updatedPortfolio) => {
        if (!updatedPortfolio) {
          console.error('Failed to update portfolio.');
        }
      },
      error: (err) => {
        console.error('Error updating portfolio:', err);
      },
    });

    this.isEditingPortfolio.set(false);
  }

  public amountEditBalance = 0;
  readonly portfolioValue = computed(() => {
    const portfolio = this.portfolio();
    const base = portfolio?.portfolioValue ?? portfolio?.initialEquity ?? 0;
    return base + this.rewards();
  });

  readonly operations = computed(() => {
    const portfolio = this.portfolio();
    if (!portfolio) return [];
    return this.db.operations().filter((op) => op.portfolioId === portfolio.id);
  });
  readonly assets = computed(() => {
    const portfolio = this.db.currentPortfolio();
    if (!portfolio) return [];
    return this.db.assets().filter((a) => a.portfolioId === portfolio.id);
  });
  readonly portfolio = this.db.currentPortfolio;

  readonly openPnl = computed(() =>
    this.openOperations().reduce((sum, op) => {
      const asset = this.assets().find((a) => a.id === op.assetId);
      if (!asset || !op.exitPrice) return sum;
      const unrealized = (asset.currentPrice - op.entryPrice) * op.positionSize;
      return sum + unrealized;
    }, 0),
  );

  readonly closedPnl = computed(() =>
    this.closedOperations().reduce((sum, op) => sum + op.resultDollar, 0),
  );

  readonly totalEquity = computed(() => {
    const initial = this.portfolio()?.initialEquity ?? 0;
    return initial + this.rewards();
  });

  readonly rewards = computed(() => {
    const ops = this.operations();
    return ops.reduce((sum, op) => sum + op.resultDollar, 0);
  });

  readonly dailyPnl = computed(() => {
    const today = new Date().toISOString().slice(0, 10);
    return this.closedOperations()
      .filter((op) => op.exitDate?.slice(0, 10) === today)
      .reduce((sum, op) => sum + op.resultDollar, 0);
  });

  readonly weeklyPnl = computed(() => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    return this.closedOperations()
      .filter((op) => op.exitDate && op.exitDate >= weekAgo)
      .reduce((sum, op) => sum + op.resultDollar, 0);
  });

  readonly monthlyPnl = computed(() => {
    const now = new Date();
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    return this.closedOperations()
      .filter((op) => op.exitDate && op.exitDate >= monthAgo)
      .reduce((sum, op) => sum + op.resultDollar, 0);
  });

  readonly openPositions = computed(() => this.openOperations().length);

  readonly winRate = computed(() => {
    const closed = this.closedOperations();
    if (!closed.length) return 0;
    const winners = closed.filter((op) => op.resultDollar > 0).length;
    return winners / closed.length;
  });

  readonly profitFactor = computed(() => {
    const gains = this.closedOperations()
      .filter((op) => op.resultDollar > 0)
      .reduce((sum, op) => sum + op.resultDollar, 0);
    const losses = Math.abs(
      this.closedOperations()
        .filter((op) => op.resultDollar < 0)
        .reduce((sum, op) => sum + op.resultDollar, 0),
    );
    return losses === 0 ? (gains > 0 ? 999 : 0) : gains / losses;
  });

  readonly maxDrawdown = computed(() => {
    const equity = this.equityCurve();
    let peak = equity[0]?.[1] ?? 0;
    let maxDD = 0;
    for (const [, value] of equity) {
      if (value > peak) peak = value;
      const drawdown = peak === 0 ? 0 : ((peak - value) / peak) * -1;
      if (drawdown < maxDD) maxDD = drawdown;
    }
    return maxDD;
  });

  readonly equityCurve = computed(() => {
    const initial = this.portfolio()?.initialEquity ?? 100000;
    const closed = [...this.closedOperations()].sort(
      (a, b) => new Date(a.exitDate!).getTime() - new Date(b.exitDate!).getTime(),
    );
    const points: [string, number][] = [['Start', initial]];
    let equity = initial;
    for (const op of closed) {
      equity += op.resultDollar;
      points.push([op.exitDate!.slice(0, 7), equity]);
    }
    if (points.length === 1) {
      points.push(['Current', this.totalEquity()]);
    }
    return points;
  });

  readonly equitySeries = computed<ApexAxisChartSeries>(() => [
    {
      name: 'Equity',
      data: this.equityCurve().map(([, value]) => Math.round(value * 100) / 100),
    },
  ]);

  readonly equityCategories = computed(() => this.equityCurve().map(([label]) => label));

  protected readonly closedOperations = computed(() =>
    this.operations().filter((op) => op.status === 'closed'),
  );

  protected readonly openOperations = computed(() =>
    this.operations().filter((op) => op.status === 'open'),
  );

  modifyCurrentBalance(amount: number){
    const balance = this.portfolio()?.initialEquity ?? 0;
    this.amountEditBalance = amount;
    const newBalance = balance + amount; 

    if (this.portfolio()) {
      this.db.update<Portfolio>('portfolios', this.portfolio()!.id, { initialEquity: newBalance }).subscribe({
        next: (updatedPortfolio) => {
          if (updatedPortfolio) {
            console.log('Balance updated successfully:', updatedPortfolio);
          } else {
            console.error('Failed to update balance.');
          }
        },
        error: (err) => {
          console.error('Error updating balance:', err);
        },
      });
    }
  }

}
