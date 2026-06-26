import { Component, computed, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { ApexAxisChartSeries } from 'ng-apexcharts';
import { DbService } from '../../core/services/db.service';
import { ChartWrapperComponent } from '../../shared/components';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [MatCardModule, ChartWrapperComponent],
  templateUrl: './analytics.component.html',
  styleUrl: './analytics.component.scss',
})
export class AnalyticsComponent {
  private readonly db = inject(DbService);

  readonly strategyPerformance = computed<ApexAxisChartSeries>(() => {
    const strategies = this.db.userEntities(this.db.strategies());
    const operations = this.db.userEntities(this.db.operations());
    const data = strategies.map((strategy) => {
      const total = operations
        .filter((op) => op.strategyId === strategy.id)
        .reduce((sum, op) => sum + op.resultDollar, 0);
      return { x: strategy.name, y: Math.round(total * 100) / 100 };
    });
    return [{ name: 'P&L', data }];
  });

  readonly assetPerformance = computed<ApexAxisChartSeries>(() => {
    const portfolio = this.db.currentPortfolio();
    const assets = portfolio
      ? this.db.assets().filter((a) => a.portfolioId === portfolio.id)
      : [];
    return [
      {
        name: 'Unrealized P&L',
        data: assets.map((asset) => ({
          x: asset.symbol,
          y: Math.round((asset.currentPrice - asset.avgEntryPrice) * asset.quantity * 100) / 100,
        })),
      },
    ];
  });
}
