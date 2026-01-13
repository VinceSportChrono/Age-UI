import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgeChartComponent } from './age-chart/age-chart.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, AgeChartComponent],
  template: `
    <div class="flex h-screen w-full items-center justify-center bg-[#F5F5F7] p-8">
      <div class="w-full max-w-3xl">
        <app-age-chart></app-age-chart>
      </div>
    </div>
  `,
  styles: []
})
export class AppComponent { }
