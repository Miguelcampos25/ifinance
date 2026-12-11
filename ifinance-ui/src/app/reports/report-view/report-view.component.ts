import { CurrencyPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import moment from 'moment';
import { ButtonModule } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';

import { ErrorHandlerService } from '../../core/error-handler.service';
import { Report } from '../../core/model';
import { ReportService } from '../report.service';

@Component({
  selector: 'app-report-view',
  imports: [CurrencyPipe, FormsModule, ButtonModule, DatePicker],
  templateUrl: './report-view.component.html',
  styleUrl: './report-view.component.css'
})
export class ReportViewComponent implements OnInit {

  report?: Report;
  loading = false;
  initialDate: Date | null = moment().startOf('month').toDate();
  finalDate: Date | null = new Date();

  constructor(
    private readonly reportService: ReportService,
    private readonly errorHandler: ErrorHandlerService,
    private readonly title: Title
  ) { }

  ngOnInit(): void {
    this.title.setTitle('Relatórios - iFinance');
    this.search();
  }

  search(): void {
    this.loading = true;
    this.reportService.summary(this.initialDate, this.finalDate)
      .then(report => {
        this.report = report;
      })
      .catch(error => this.errorHandler.handle(error))
      .finally(() => {
        this.loading = false;
      });
  }

  monthLabel(label: string): string {
    const [year, month] = label.split('-');
    return `${month}/${year}`;
  }
}
