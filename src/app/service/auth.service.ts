import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap, tap } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import { tienePermiso as rolTienePermiso } from './permisos';

/** Clave de storage del JWT; el interceptor la comparte. */
export const TOKEN_STORAGE_KEY = 'kdx_access_token';

const KEYS = {
  token: TOKEN_STORAGE_KEY,
  username: 'kdx_username',
  role: 'kdx_role',
  nombre: 'kdx_nombre',
} as const;

/** Identidad autenticada que expone la API. */
export interface UsuarioActual {
  username: string;
  role: string;
  nombre: string;
}

/**
 * Sesión JWT de Kardexa.
 *
 * Reutiliza el mismo `/auth/login` de `back_sys`, pero guarda la sesión bajo
 * claves propias (`kdx_*`) para no interferir con la sesión de MedicalApp si
 * ambas aplicaciones comparten origen.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = environment.apiUrl;

  readonly token = signal<string | null>(null);
  readonly username = signal<string | null>(null);
  readonly role = signal<string | null>(null);
  readonly nombreUsuario = signal<string | null>(null);

  constructor() {
    this.cargarTokenDelStorage();
  }

  /** Autentica contra el backend y carga la identidad del usuario. */
  login(username: string, password: string): Observable<UsuarioActual> {
    const body = new HttpParams().set('username', username).set('password', password);

    return this.http.post<{ access_token: string }>(`${this.baseUrl}/auth/login`, body).pipe(
      tap((response) => {
        if (!response?.access_token) {
          throw new Error('El servidor no devolvió un token.');
        }
        this.guardarToken(response.access_token);
      }),
      switchMap(() => this.getCurrentUser()),
      catchError((error) => this.manejarError(error, 'iniciar sesión')),
    );
  }

  /** Consulta `/auth/me` y sincroniza la identidad en señales y storage. */
  getCurrentUser(): Observable<UsuarioActual> {
    return this.http.get<UsuarioActual>(`${this.baseUrl}/auth/me`).pipe(
      tap((response) => {
        localStorage.setItem(KEYS.username, response.username);
        localStorage.setItem(KEYS.role, response.role);
        localStorage.setItem(KEYS.nombre, response.nombre ?? response.username);
        this.username.set(response.username);
        this.role.set(response.role);
        this.nombreUsuario.set(response.nombre ?? response.username);
      }),
      catchError((error) => this.manejarError(error, 'obtener usuario actual')),
    );
  }

  /** Identidad disponible, con respaldo del storage local. */
  getUsuarioActual(): UsuarioActual {
    return {
      username: this.username() ?? localStorage.getItem(KEYS.username) ?? '',
      role: this.role() ?? localStorage.getItem(KEYS.role) ?? '',
      nombre: this.nombreUsuario() ?? localStorage.getItem(KEYS.nombre) ?? '',
    };
  }

  /** ¿Hay una sesión vigente? */
  isAuthenticated(): boolean {
    return !!this.token();
  }

  /** ¿El rol actual pertenece al conjunto indicado? `admin` siempre pasa. */
  tieneRol(roles: readonly string[]): boolean {
    const actual = this.role() ?? localStorage.getItem(KEYS.role);
    if (!actual) return false;
    return actual === 'admin' || roles.includes(actual);
  }

  /** ¿El rol actual tiene el permiso indicado en la matriz de insumos? */
  tienePermiso(permiso: string): boolean {
    const actual = this.role() ?? localStorage.getItem(KEYS.role);
    return rolTienePermiso(actual, permiso);
  }

  /** Cierra la sesión local y vuelve al login. */
  logOut(): void {
    Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
    this.token.set(null);
    this.username.set(null);
    this.role.set(null);
    this.nombreUsuario.set(null);
    this.router.navigate(['/login']);
  }

  private guardarToken(token: string): void {
    localStorage.setItem(KEYS.token, token);
    this.token.set(token);
  }

  private tokenExpirado(token: string): boolean {
    try {
      const parte = token.split('.')[1];
      if (!parte) return false;
      const base64 = parte.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
      const payload = JSON.parse(atob(padded)) as { exp?: number };
      return typeof payload.exp === 'number' && payload.exp > 0
        ? payload.exp * 1000 < Date.now()
        : false;
    } catch {
      return false;
    }
  }

  private cargarTokenDelStorage(): void {
    const token = localStorage.getItem(KEYS.token);
    if (!token || this.tokenExpirado(token)) {
      this.limpiarSesionLocal();
      return;
    }
    this.token.set(token);
    this.username.set(localStorage.getItem(KEYS.username));
    this.role.set(localStorage.getItem(KEYS.role));
    this.nombreUsuario.set(localStorage.getItem(KEYS.nombre));
  }

  private limpiarSesionLocal(): void {
    Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
    this.token.set(null);
    this.username.set(null);
    this.role.set(null);
    this.nombreUsuario.set(null);
  }

  private manejarError(error: unknown, operacion: string): Observable<never> {
    console.error(`❌ Error al ${operacion}:`, error);
    if (error instanceof HttpErrorResponse && error.status === 401 && this.token()) {
      this.logOut();
    }
    return throwError(() => error);
  }
}
