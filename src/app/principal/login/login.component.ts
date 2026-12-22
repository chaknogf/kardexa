import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../service/auth.service';
import { IconComponent } from '../../shared/icon.component';

/**
 * Acceso a Kardexa.
 *
 * Usa las mismas credenciales de `back_sys`, pero abre una sesión propia.
 * El backend sigue siendo la autoridad de roles: aquí solo se evita mostrar
 * opciones que el usuario no podrá ejecutar.
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
    <main class="login">
      <section class="brand" aria-hidden="true">
        <div class="brand-mark"><app-icon name="kardex" [size]="34" /></div>
        <p class="brand-kicker">Flujo operativo hospitalario</p>
        <h1 class="brand-title">Kardexa</h1>
        <p class="brand-lead">
          Insumos, farmacia, bodega y enfermería en una sola línea de trabajo:
          desde la lista básica y el dictamen técnico hasta la asignación por expediente.
        </p>
        <ul class="brand-steps">
          <li><span>01</span> Catálogo, lista básica y dictamen técnico con importación CSV</li>
          <li><span>02</span> Solicitud de pedido, orden de compra documental e ingreso con factura</li>
          <li><span>03</span> Requisiciones, despachos, devoluciones, inventario a ciegas y kardex</li>
          <li><span>04</span> Enfermería asigna insumos por expediente en hospitalización, emergencia o coex</li>
        </ul>
      </section>

      <section class="panel">
        <div class="panel-head">
          <p class="eyebrow">Bienvenido de nuevo</p>
          <h2>Inicia sesión</h2>
          <p class="hint">Usa tu usuario institucional. La sesión de MedicalApp no se modifica.</p>
        </div>

        <form (ngSubmit)="entrar()" #form="ngForm" class="form" autocomplete="on">
          <label class="field">
            <span class="theme-label">Usuario</span>
            <input
              class="theme-input"
              name="username"
              [(ngModel)]="username"
              required
              autocomplete="username"
              autocapitalize="none"
              spellcheck="false"
              placeholder="usuario"
            />
          </label>

          <label class="field">
            <span class="theme-label">Contraseña</span>
            <input
              class="theme-input"
              type="password"
              name="password"
              [(ngModel)]="password"
              required
              autocomplete="current-password"
              placeholder="••••••••"
            />
          </label>

          @if (error()) {
            <p class="alerta" role="alert">{{ error() }}</p>
          }

          <button
            type="submit"
            class="theme-btn theme-btn--primary submit"
            [disabled]="cargando() || form.invalid"
          >
            {{ cargando() ? 'Validando…' : 'Entrar a Kardexa' }}
          </button>
        </form>

        <p class="foot">
          Kardexa · Hospital General Tipo I de Tecpán Guatemala
        </p>
      </section>
    </main>
  `,
  styles: [`
    :host { display: block; min-height: 100dvh; }
    .login {
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      min-height: 100dvh;
      padding: clamp(1rem, 4vw, 3rem);
      gap: clamp(1.5rem, 5vw, 5rem);
      align-items: center;
      max-width: 1180px;
      margin-inline: auto;
    }
    .brand { display: grid; gap: var(--theme-space-3); max-width: 34rem; }
    .brand-mark {
      display: grid;
      place-items: center;
      width: 62px;
      height: 62px;
      border-radius: 18px;
      color: var(--theme-primary-light);
      background: var(--theme-primary-dim);
      border: 1px solid var(--theme-border-strong);
      box-shadow: var(--theme-shadow-md);
    }
    .brand-kicker {
      margin: 0;
      font-size: var(--theme-font-size-xs);
      font-weight: var(--theme-font-weight-bold);
      letter-spacing: .18em;
      text-transform: uppercase;
      color: var(--theme-primary-light);
    }
    .brand-title {
      margin: 0;
      font-family: var(--theme-font-mono);
      font-size: clamp(2.6rem, 6vw, 4.4rem);
      line-height: .95;
      letter-spacing: -.04em;
      color: var(--theme-text);
    }
    .brand-lead {
      margin: 0;
      max-width: 30rem;
      color: var(--theme-text-muted);
      font-size: var(--theme-font-size-md);
      line-height: 1.55;
    }
    .brand-steps {
      list-style: none;
      margin: var(--theme-space-2) 0 0;
      padding: 0;
      display: grid;
      gap: var(--theme-space-2);
    }
    .brand-steps li {
      display: flex;
      gap: var(--theme-space-2);
      align-items: baseline;
      color: var(--theme-text-muted);
      font-size: var(--theme-font-size-sm);
    }
    .brand-steps span {
      font-family: var(--theme-font-mono);
      font-size: var(--theme-font-size-xs);
      color: var(--theme-primary-light);
    }
    .panel {
      width: 100%;
      max-width: 27rem;
      margin-inline: auto;
      padding: clamp(1.25rem, 3vw, 2rem);
      display: grid;
      gap: var(--theme-space-4);
      border: 1px solid var(--theme-border);
      border-radius: var(--theme-radius-xl);
      background: var(--theme-surface);
      box-shadow: var(--theme-shadow-lg);
    }
    .eyebrow {
      margin: 0 0 4px;
      font-size: var(--theme-font-size-xs);
      font-weight: var(--theme-font-weight-bold);
      letter-spacing: .1em;
      text-transform: uppercase;
      color: var(--theme-primary-light);
    }
    .panel-head h2 {
      margin: 0;
      font-family: var(--theme-font-ui);
      font-size: var(--theme-font-size-xl);
      color: var(--theme-text);
    }
    .hint {
      margin: var(--theme-space-1) 0 0;
      color: var(--theme-text-muted);
      font-size: var(--theme-font-size-sm);
      line-height: 1.45;
    }
    .form { display: grid; gap: var(--theme-space-3); }
    .field { display: grid; gap: var(--theme-space-1); }
    .alerta {
      margin: 0;
      padding: var(--theme-space-2);
      border-radius: var(--theme-radius-md);
      font-size: var(--theme-font-size-sm);
      color: var(--theme-danger-soft);
      background: var(--theme-danger-dim);
    }
    .submit { width: 100%; min-height: var(--theme-touch-comfortable); }
    .foot {
      margin: 0;
      text-align: center;
      color: var(--theme-text-faint);
      font-size: var(--theme-font-size-xs);
    }
    @media (max-width: 860px) {
      .login { grid-template-columns: 1fr; align-content: start; }
      .brand { max-width: none; }
      .brand-title { font-size: clamp(2.4rem, 11vw, 3.4rem); }
      .brand-steps { display: none; }
      .panel { max-width: none; }
    }
  `],
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  username = '';
  password = '';
  readonly cargando = signal(false);
  readonly error = signal('');

  constructor() {
    // Si ya hay sesión vigente, no tiene sentido mostrar el formulario.
    if (this.auth.isAuthenticated()) {
      this.router.navigateByUrl('/flujo', { replaceUrl: true });
    }
  }

  entrar(): void {
    if (this.cargando()) return;
    this.error.set('');
    this.cargando.set(true);

    this.auth.login(this.username.trim(), this.password).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/flujo';
        this.router.navigateByUrl(returnUrl);
      },
      error: (error) => {
        this.cargando.set(false);
        this.error.set(this.mensaje(error));
      },
    });
  }

  private mensaje(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 401) return 'Usuario o contraseña incorrectos.';
      if (error.status === 403) return 'La cuenta está inactiva o sin permisos.';
      if (error.status === 0) return 'No se pudo conectar con el servidor.';
      if (typeof error.error?.detail === 'string') return error.error.detail;
    }
    return 'No se pudo iniciar sesión. Intenta de nuevo.';
  }
}
