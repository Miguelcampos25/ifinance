import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import moment from 'moment';
import { firstValueFrom } from 'rxjs';

import { API_BASE_URL } from '../core/api.config';
import { QUERY_DATE_FORMAT } from '../core/date-format';
import { Report } from '../core/model';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private readonly reportsUrl = `${API_BASE_URL}/reports`;

  constructor(private readonly http: HttpClient) { }

  summary(initialDate?: Date | null, finalDate?: Date | null): Promise<Report> {
    let params = new HttpParams();
    if (initialDate) {
      params = params.set('initialDate', moment(initialDate).format(QUERY_DATE_FORMAT));
    }
    if (finalDate) {
      params = params.set('finalDate', moment(finalDate).format(QUERY_DATE_FORMAT));
    }
    return firstValueFrom(this.http.get<Report>(`${this.reportsUrl}/summary`, { params }));
  }
}
