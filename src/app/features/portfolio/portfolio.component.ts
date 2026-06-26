import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe, TitleCasePipe, DecimalPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { DbService } from '../../core/services/db.service';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [MatCardModule, MatTableModule, CurrencyPipe, TitleCasePipe, DecimalPipe],
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.scss',
})
export class PortfolioComponent {
  private readonly db = inject(DbService);

  readonly assets = computed(() => {
    const portfolio = this.db.currentPortfolio();
    if (!portfolio) return [];
    return this.db.assets().filter((a) => a.portfolioId === portfolio.id);
  });
  readonly displayedColumns = ['symbol', 'name', 'type', 'quantity', 'avgEntry', 'price', 'value'];

  readonly totalValue = computed(() =>
    this.assets().reduce((sum, a) => sum + a.currentPrice * a.quantity, 0),
  );
}
