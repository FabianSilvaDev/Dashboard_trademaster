import { Component, input, computed } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CurrencyPipe, DecimalPipe, PercentPipe } from '@angular/common';

type KpiFormat = 'currency' | 'percent' | 'number' | 'raw';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [MatCardModule, MatIconModule, CurrencyPipe, DecimalPipe, PercentPipe],
  templateUrl: './kpi-card.component.html',
  styleUrl: './kpi-card.component.scss',
})
export class KpiCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<number | string>();
  readonly format = input<KpiFormat>('raw');
  readonly currencyCode = input<string>('USD');
  readonly change = input<number | null>(null);
  readonly changeLabel = input<string>('');
  readonly icon = input<string>('');
  readonly iconColor = input<string>('primary');

  protected readonly isPositive = computed(() => {
    const c = this.change();
    return c !== null && c >= 0;
  });

  protected readonly isNegative = computed(() => {
    const c = this.change();
    return c !== null && c < 0;
  });
}
