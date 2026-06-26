import { Component, input, signal, effect } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { NgApexchartsModule, ApexAxisChartSeries, ApexChart, ApexXAxis, ApexStroke, ApexDataLabels, ApexTitleSubtitle } from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
  dataLabels: ApexDataLabels;
  title: ApexTitleSubtitle;
  colors: string[];
};

@Component({
  selector: 'app-chart-wrapper',
  standalone: true,
  imports: [MatCardModule, NgApexchartsModule],
  templateUrl: './chart-wrapper.component.html',
  styleUrl: './chart-wrapper.component.scss',
})
export class ChartWrapperComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly series = input<ApexAxisChartSeries>([]);
  readonly categories = input<string[]>([]);
  readonly colors = input<string[]>(['#2563eb', '#10b981']);
  readonly height = input<number>(320);
  readonly type = input<ApexChart['type']>('area');

  protected chartOptions = signal<ChartOptions | null>(null);

  constructor() {
    effect(() => {
      this.chartOptions.set({
        series: this.series(),
        chart: {
          type: this.type(),
          height: this.height(),
          toolbar: { show: false },
          fontFamily: 'Inter, Roboto, sans-serif',
        },
        xaxis: {
          categories: this.categories(),
          labels: { style: { colors: '#6b7280' } },
          axisBorder: { show: false },
          axisTicks: { show: false },
        },
        stroke: { curve: 'smooth', width: 2 },
        dataLabels: { enabled: false },
        title: { text: this.title(), style: { fontSize: '16px', fontWeight: 600 } },
        colors: this.colors(),
      });
    });
  }
}
