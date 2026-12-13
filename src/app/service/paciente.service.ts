import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { BaseApiService } from './base-api.service';
import { PacienteListResponse } from '../interface/interfaces';

/**
 * Búsqueda de pacientes para los selectores del flujo de insumos.
 *
 * Deliberadamente mínimo: Kardexa solo necesita identificar al paciente
 * (nombre, expediente, CUI), no editar su expediente.
 */
@Injectable({ providedIn: 'root' })
export class PacienteService extends BaseApiService {
  constructor(http: HttpClient, router: Router) {
    super(http, router);
  }

  getPacientes(filtros: Record<string, unknown>): Observable<PacienteListResponse> {
    return this.http
      .get<PacienteListResponse>(`${this.baseUrl}/pacientes/buscar`, {
        params: this.limpiarParametros(filtros),
      })
      .pipe(catchError((error) => this.manejarError(error, 'buscar pacientes')));
  }
}
