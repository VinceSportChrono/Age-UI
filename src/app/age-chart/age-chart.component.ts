import { Component, ViewChild, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

@Component({
    selector: 'app-age-chart',
    standalone: true,
    imports: [CommonModule, BaseChartDirective, FormsModule],
    template: `
    <div class="bg-white p-8 rounded-3xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-shadow duration-300 w-full max-w-4xl mx-auto">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h3 class="text-xl font-bold tracking-tight text-gray-900">Age Distribution Trend</h3>
          <p class="text-sm text-gray-500 mt-1">Participant demographics by age</p>
        </div>
      </div>
      
      <!-- Premium Double Slider -->
      <div class="mb-8">
        <div class="flex justify-between items-center mb-3">
          <div class="bg-gray-100 px-3 py-1.5 rounded-lg">
            <span class="text-sm font-semibold text-gray-700">{{ minAge }}</span>
            <span class="text-xs text-gray-400 ml-1">yrs</span>
          </div>
          <span class="text-xs text-gray-400 font-medium">Age Range</span>
          <div class="bg-gray-100 px-3 py-1.5 rounded-lg">
            <span class="text-sm font-semibold text-gray-700">{{ maxAge }}</span>
            <span class="text-xs text-gray-400 ml-1">yrs</span>
          </div>
        </div>
        
        <div class="slider-container">
          <!-- Background Track -->
          <div class="slider-track"></div>
          
          <!-- Active Range -->
          <div class="slider-range" 
               [style.left.%]="getMinPercent()" 
               [style.right.%]="100 - getMaxPercent()">
          </div>
          
          <!-- Min Thumb (lower z-index when at high values) -->
          <input type="range" 
                 [value]="minAge"
                 (input)="onMinInput($event)"
                 [min]="globalMin" 
                 [max]="globalMax" 
                 step="1"
                 class="slider-thumb"
                 [class.z-50]="minAge > (globalMax + globalMin) / 2">
                 
          <!-- Max Thumb (lower z-index when at low values) -->
          <input type="range" 
                 [value]="maxAge"
                 (input)="onMaxInput($event)"
                 [min]="globalMin" 
                 [max]="globalMax" 
                 step="1"
                 class="slider-thumb"
                 [class.z-50]="maxAge <= (globalMax + globalMin) / 2">
        </div>
        
        <!-- Scale Labels -->
        <div class="flex justify-between mt-2">
          <span class="text-[10px] text-gray-300">{{ globalMin }}</span>
          <span class="text-[10px] text-gray-300">{{ globalMax }}</span>
        </div>
        
        <!-- Participant Count in Range -->
        <div class="mt-4 text-center">
          <span class="text-3xl font-bold text-blue-600">{{ totalInRange | number }}</span>
          <span class="text-sm text-gray-400 ml-2">participants in range</span>
        </div>
      </div>

      <div class="relative h-80 w-full">
        <canvas baseChart
          [data]="chartData"
          [options]="chartOptions"
          [type]="chartType">
        </canvas>
      </div>
    </div>
  `,
    styles: [`
    .slider-container {
      position: relative;
      height: 6px;
      width: 100%;
    }
    
    .slider-track {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 6px;
      background: #e5e7eb;
      border-radius: 999px;
    }
    
    .slider-range {
      position: absolute;
      top: 0;
      height: 6px;
      background: linear-gradient(90deg, #007AFF, #34aadc);
      border-radius: 999px;
    }
    
    .slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 100%;
      height: 6px;
      background: transparent;
      pointer-events: none;
      margin: 0;
      padding: 0;
    }
    
    .slider-thumb::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      pointer-events: auto;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #ffffff;
      border: 2px solid #007AFF;
      box-shadow: 0 2px 8px rgba(0, 122, 255, 0.3), 0 1px 3px rgba(0,0,0,0.1);
      cursor: pointer;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    
    .slider-thumb::-webkit-slider-thumb:hover {
      transform: scale(1.1);
      box-shadow: 0 3px 12px rgba(0, 122, 255, 0.4), 0 2px 4px rgba(0,0,0,0.15);
    }
    
    .slider-thumb::-webkit-slider-thumb:active {
      transform: scale(1.05);
    }
    
    .slider-thumb::-moz-range-thumb {
      pointer-events: auto;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #ffffff;
      border: 2px solid #007AFF;
      box-shadow: 0 2px 8px rgba(0, 122, 255, 0.3), 0 1px 3px rgba(0,0,0,0.1);
      cursor: pointer;
    }

    .slider-thumb:focus {
      outline: none;
    }
  `]
})
export class AgeChartComponent implements OnInit {
    @ViewChild(BaseChartDirective) chart: BaseChartDirective | undefined;

    public chartType: ChartType = 'line';
    public chartData: ChartData<'line'>;

    // Slider State
    public globalMin = 18;
    public globalMax = 90;
    public minAge = 18;
    public maxAge = 90;
    public totalInRange = 0;

    // Data Storage
    private fullLabels: string[] = [];
    private fullData: number[] = [];

    public chartOptions: ChartConfiguration['options'] = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleFont: { size: 13, weight: 'bold', family: '-apple-system, sans-serif' },
                bodyFont: { size: 13, family: '-apple-system, sans-serif' },
                cornerRadius: 8,
                displayColors: false,
                intersect: false,
                mode: 'index',
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: {
                    autoSkip: true,
                    maxTicksLimit: 15,
                    font: { family: '-apple-system, sans-serif', size: 11 },
                    color: '#86868b'
                },
                border: { display: false }
            },
            y: {
                beginAtZero: true,
                grid: { color: '#f5f5f7' },
                ticks: {
                    font: { family: '-apple-system, sans-serif', size: 11 },
                    color: '#86868b'
                },
                border: { display: false }
            }
        },
        elements: {
            line: { tension: 0.4, borderWidth: 2 },
            point: { radius: 0, hitRadius: 10, hoverRadius: 6 }
        }
    };

    constructor() {
        this.chartData = { labels: [], datasets: [] };
    }

    ngOnInit() {
        const { labels, data } = this.generateData();
        this.fullLabels = labels;
        this.fullData = data;
        this.updateChartData();
    }

    private generateData() {
        const labels = [];
        const data = [];
        for (let age = this.globalMin; age <= this.globalMax; age++) {
            labels.push(age.toString());
            const x = age;
            const mean = 38;
            const stdDev = 15;
            const num = Math.exp(-Math.pow(x - mean, 2) / (2 * Math.pow(stdDev, 2)));
            const count = Math.round(num * 500 + (Math.random() * 50));
            data.push(count);
        }
        return { labels, data };
    }

    onMinInput(event: Event) {
        const input = event.target as HTMLInputElement;
        const value = parseInt(input.value, 10);
        // Prevent min from going past max - 1
        const clampedValue = Math.min(value, this.maxAge - 1);
        this.minAge = clampedValue;
        // Force the input to show the clamped value
        input.value = clampedValue.toString();
        this.updateChartData();
    }

    onMaxInput(event: Event) {
        const input = event.target as HTMLInputElement;
        const value = parseInt(input.value, 10);
        // Prevent max from going below min + 1
        const clampedValue = Math.max(value, this.minAge + 1);
        this.maxAge = clampedValue;
        // Force the input to show the clamped value
        input.value = clampedValue.toString();
        this.updateChartData();
    }

    private updateChartData() {
        const startIndex = this.minAge - this.globalMin;
        const endIndex = this.maxAge - this.globalMin;

        const newLabels = this.fullLabels.slice(startIndex, endIndex + 1);
        const newData = this.fullData.slice(startIndex, endIndex + 1);

        this.chartData = {
            labels: newLabels,
            datasets: [
                {
                    data: newData,
                    label: 'Participants',
                    backgroundColor: 'rgba(0, 122, 255, 0.12)',
                    borderColor: '#007AFF',
                    pointBackgroundColor: '#007AFF',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#007AFF',
                    fill: 'origin',
                }
            ]
        };

        // Calculate total participants in range
        this.totalInRange = newData.reduce((sum, val) => sum + val, 0);

        this.chart?.update();
    }

    getMinPercent() {
        return ((this.minAge - this.globalMin) / (this.globalMax - this.globalMin)) * 100;
    }

    getMaxPercent() {
        return ((this.maxAge - this.globalMin) / (this.globalMax - this.globalMin)) * 100;
    }
}
