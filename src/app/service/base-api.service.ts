import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

/**
 * Base común para los servicios de datos de Kardexa.
 *
 * A diferencia de la app médica, este frontend no mantiene una cola offline:
 * el flujo de insumos/farmacia requiere stock y estados siempre frescos. Los
 * GET se reintentan una vez mediante `retryInterceptor`.
 */
@Injectable({ providedIn: 'root' })
export class BaseApiService {
  readonly baseUrl = environment.apiUrl;
  readonly isLoading = signal(false);

  protected readonly auth = inject(AuthService);

  constructor(
    protected http: HttpClient,
    protected router: Router,
  ) {}

  /** Convierte un objeto de filtros en `HttpParams`, omitiendo valores vacíos. */
  protected limpiarParametros(filtros: Record<string, unknown>): HttpParams {
    let params = new HttpParams();
    Object.entries(filtros).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    });
    return params;
  }

  /** Registra el error y cierra la sesión si el backend responde 401. */
  protected manejarError(error: unknown, operacion: string): Observable<never> {
    console.error(`❌ Error al ${operacion}:`, error);
    if (error instanceof HttpErrorResponse && error.status === 401) {
      this.auth.logOut();
    }
    return throwError(() => error);
  }

  /** Fecha local en formato ISO corto (para filtros por día). */
  protected hoy(): string {
    return new Date().toLocaleDateString('en-CA');
  }
}
