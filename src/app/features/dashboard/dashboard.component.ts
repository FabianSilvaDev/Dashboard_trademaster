import { Component, computed, inject, signal } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { ApexAxisChartSeries } from 'ng-apexcharts';
import { DbService } from '../../core/services/db.service';
import { KpiCardComponent, ChartWrapperComponent } from '../../shared/components';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatGridListModule, MatCardModule, KpiCardComponent, ChartWrapperComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly db = inject(DbService);


  readonly portfolioValue = computed(() => {
    return this.assets().reduce((sum, asset) => {
      const value = asset.currentPrice * asset.quantity;
      return sum + (isNaN(value) ? 0 : value);
    }, 0);
  });

  readonly operations = computed(() => this.db.userEntities(this.db.operations()));
  readonly assets = computed(() => {
    const portfolio = this.db.currentPortfolio();
    if (!portfolio) return [];
    return this.db.assets().filter((a) => a.portfolioId === portfolio.id);
  });
  readonly portfolio = this.db.currentPortfolio;

  readonly totalEquity = computed(() => {
    const initial = this.portfolio()?.initialEquity ?? 0;
    const closedPnl = this.closedOperations().reduce((sum, op) => sum + op.resultDollar, 0);
    const openPnl = this.openOperations().reduce((sum, op) => {
      const asset = this.assets().find((a) => a.id === op.assetId);
      if (!asset || !op.exitPrice) return sum;
      const unrealized = (asset.currentPrice - op.entryPrice) * op.positionSize;
      return sum + unrealized;
    }, 0);
    return initial + closedPnl + openPnl;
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
}
