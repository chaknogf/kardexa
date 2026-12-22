import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InsumosService } from '../../insumos/insumos.service';
import {
  ImportacionInsumo,
  ImportacionInsumoListResponse,
  Insumo,
  InsumoDetalle,
  InsumoListResponse,
} from '../../insumos/insumos.model';
import { ImportacionLogComponent } from '../../insumos/importacion-log/importacion-log.component';
import { AuthService } from '../../service/auth.service';

/**
 * Catálogo de insumos y presentaciones.
 *
 * La búsqueda es server-side (`q`) y paginada; el detalle carga las
 * presentaciones ya resueltas por el backend para no mostrar IDs.
 */
@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule, ImportacionLogComponent],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <p class="eyebrow">Insumos · Catálogo</p>
          <h2>Insumos y presentaciones</h2>
          <p class="muted">
            Busca por nombre o código. Las presentaciones son la base de las
            requisiciones, despachos y unidosis.
          </p>
        </div>
        <div class="head-actions">
          @if (puedeEditar()) {
            <button type="button" class="theme-btn theme-btn--primary" (click)="nuevo()">
              Nuevo insumo
            </button>
          }
          @if (puedeEditar()) {
            <label class="theme-btn file-btn" [class.file-btn--busy]="importando">
              {{ importando ? 'Importando…' : 'Importar CSV' }}
              <input
                type="file"
                accept=".csv"
                (change)="importar($event)"
                [disabled]="importando"
                hidden
              />
            </label>
          }
        </div>
      </header>

      @if (mensaje()) {
        <p class="alerta alerta--ok" role="status">{{ mensaje() }}</p>
      }
      @if (error()) {
        <p class="alerta alerta--error" role="alert">{{ error() }}</p>
      }

      @if (formVisible()) {
        <section class="theme-card form-card" aria-label="Formulario de insumo">
          <h3 class="section-title">{{ editandoId() ? 'Editar insumo' : 'Nuevo insumo' }}</h3>
          <div class="form-grid">
            <label class="field">
              <span class="theme-label">Renglón</span>
              <input class="theme-input" name="renglon" [(ngModel)]="form.renglon" maxlength="3" placeholder="261" />
            </label>
            <label class="field">
              <span class="theme-label">Código</span>
              <input class="theme-input" name="codigo" [(ngModel)]="form.codigo_insumo" placeholder="Código único" />
            </label>
            <label class="field wide">
              <span class="theme-label">Nombre</span>
              <input class="theme-input" name="nombre" [(ngModel)]="form.nombre" placeholder="Nombre del insumo" />
            </label>
            <label class="field wide">
              <span class="theme-label">Características</span>
              <textarea class="theme-input" name="caracteristicas" rows="2" [(ngModel)]="form.caracteristicas"></textarea>
            </label>
            <label class="check">
              <input type="checkbox" name="activo" [(ngModel)]="form.activo" />
              Activo
            </label>
          </div>
          <div class="form-actions">
            <button type="button" class="theme-btn theme-btn--primary" (click)="guardar()" [disabled]="guardando()">
              {{ guardando() ? 'Guardando…' : 'Guardar' }}
            </button>
            <button type="button" class="theme-btn theme-btn--ghost" (click)="cerrarForm()">Cancelar</button>
          </div>
        </section>
      }

      <section class="theme-card filtros" aria-label="Filtros">
        <label class="field grow">
          <span class="theme-label">Buscar</span>
          <input
            class="theme-input"
            type="search"
            [(ngModel)]="q"
            (ngModelChange)="onBuscar($event)"
            placeholder="Nombre o código del insumo…"
            autocomplete="off"
          />
        </label>
        <label class="check">
          <input type="checkbox" [(ngModel)]="soloActivos" (ngModelChange)="cargar(0)" />
          Solo activos
        </label>
        <button type="button" class="theme-btn" (click)="cargar(0)" [disabled]="cargando()">
          {{ cargando() ? 'Buscando…' : 'Actualizar' }}
        </button>
      </section>

      <section class="theme-card" aria-label="Resultados">
        <p class="resumen">
          {{ total() }} insumo(s) · página {{ pagina() + 1 }} de {{ paginas() }}
        </p>

        <div class="tabla-wrap">
          <table class="theme-table">
            <thead>
              <tr>
                <th scope="col">Código</th>
                <th scope="col">Nombre</th>
                <th scope="col">Renglón</th>
                <th scope="col">Estado</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (insumo of insumos(); track insumo.id) {
                <tr>
                  <td class="mono">{{ insumo.codigo_insumo }}</td>
                  <td class="nombre">{{ insumo.nombre }}</td>
                  <td class="mono">{{ insumo.renglon }}</td>
                  <td>
                    <span class="theme-badge" [class.theme-badge--success]="insumo.activo" [class.theme-badge--danger]="!insumo.activo">
                      {{ insumo.activo ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>
                  <td>
                    <div class="row-actions">
                      <button type="button" class="theme-btn" (click)="verDetalle(insumo)">Presentaciones</button>
                      @if (puedeEditar()) {
                        <button type="button" class="theme-btn theme-btn--ghost" (click)="editar(insumo)">Editar</button>
                      }
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="empty">
                    {{ cargando() ? 'Cargando catálogo…' : 'Sin insumos para el filtro actual.' }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="pager">
          <button type="button" class="theme-btn" (click)="cargar(pagina() - 1)" [disabled]="pagina() === 0 || cargando()">
            Anterior
          </button>
          <button type="button" class="theme-btn" (click)="cargar(pagina() + 1)" [disabled]="pagina() + 1 >= paginas() || cargando()">
            Siguiente
          </button>
        </div>
      </section>

      @if (detalle(); as d) {
        <section class="theme-card detalle" aria-label="Presentaciones del insumo">
          <div class="detalle-head">
            <div>
              <p class="eyebrow">{{ d.codigo_insumo }}</p>
              <h3 class="section-title">{{ d.nombre }}</h3>
            </div>
            <button type="button" class="theme-btn theme-btn--ghost" (click)="detalle.set(null)">Cerrar</button>
          </div>
          @if (d.presentaciones.length) {
            <ul class="presentaciones">
              @for (p of d.presentaciones; track p.id) {
                <li>
                  <span class="pres-nombre">{{ p.nombre }}</span>
                  <span class="pres-codigo">{{ p.codigo_presentacion }}</span>
                  <span class="pres-unidad">{{ p.cantidad_unidad }}</span>
                  <span class="theme-badge" [class.theme-badge--success]="p.activo" [class.theme-badge--danger]="!p.activo">
                    {{ p.activo ? 'Activa' : 'Inactiva' }}
                  </span>
                </li>
              }
            </ul>
          } @else {
            <p class="empty">Este insumo aún no tiene presentaciones registradas.</p>
          }
        </section>
      }

      @if (puedeVerLog()) {
        <section class="theme-card" aria-label="Bitácora de importaciones CSV">
          <div class="section-head">
            <h3 class="section-title">Bitácora de importaciones CSV</h3>
            <button type="button" class="theme-btn theme-btn--ghost" (click)="cargarImportaciones()">
              Actualizar
            </button>
          </div>
          <p class="muted">
            Log de insumos creados, actualizados, códigos duplicados omitidos y errores por archivo.
          </p>
          <app-importacion-log [importaciones]="importaciones" />
        </section>
      }
    </div>
  `,
  styles: [`
    .page {
      display: grid;
      gap: var(--theme-space-3);
      padding: var(--theme-space-4);
      max-width: 68rem;
      margin-inline: auto;
    }
    .page-head { display: flex; align-items: start; justify-content: space-between; gap: var(--theme-space-3); flex-wrap: wrap; }
    .page-head h2 { margin: 0; }
    .eyebrow {
      margin: 0 0 2px;
      font-size: var(--theme-font-size-xs);
      font-weight: 700;
      letter-spacing: .6px;
      text-transform: uppercase;
      color: var(--theme-primary-light);
    }
    .muted { margin: var(--theme-space-1) 0 0; color: var(--theme-text-muted); font-size: var(--theme-font-size-sm); }
    .head-actions { display: flex; gap: var(--theme-space-2); flex-wrap: wrap; }
    .file-btn { cursor: pointer; }
    .file-btn--busy { opacity: .6; pointer-events: none; }
    .section-head { display: flex; align-items: center; justify-content: space-between; gap: var(--theme-space-2); flex-wrap: wrap; }
    .alerta { margin: 0; padding: var(--theme-space-2); border-radius: var(--theme-radius-md); font-size: var(--theme-font-size-sm); }
    .alerta--error { color: var(--theme-danger-soft); background: var(--theme-danger-dim); }
    .alerta--ok { color: var(--theme-success); background: var(--theme-success-dim); }
    .form-card, .filtros, section[aria-label="Resultados"], .detalle { padding: var(--theme-space-3); gap: var(--theme-space-2); }
    .section-title { margin: 0; font-size: var(--theme-font-size-lg); }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--theme-space-2); }
    .field { display: grid; gap: var(--theme-space-1); }
    .field.wide { grid-column: 1 / -1; }
    .field.grow { flex: 1 1 18rem; }
    .check { display: inline-flex; align-items: center; gap: 8px; font-size: var(--theme-font-size-sm); color: var(--theme-text); }
    .form-actions { display: flex; gap: var(--theme-space-2); }
    .filtros { display: flex; align-items: end; gap: var(--theme-space-2); flex-wrap: wrap; }
    .resumen { margin: 0; font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); }
    .tabla-wrap { overflow-x: auto; }
    .theme-table td, .theme-table th { text-align: left; }
    .mono { font-variant-numeric: tabular-nums; white-space: nowrap; }
    .nombre { min-width: 14rem; }
    .row-actions { display: flex; gap: 6px; flex-wrap: wrap; }
    .row-actions .theme-btn { min-height: 34px; padding-inline: 10px; font-size: var(--theme-font-size-xs); }
    .empty { padding: var(--theme-space-4); text-align: center; color: var(--theme-text-muted); }
    .pager { display: flex; justify-content: flex-end; gap: var(--theme-space-2); }
    .detalle-head { display: flex; align-items: start; justify-content: space-between; gap: var(--theme-space-2); }
    .presentaciones { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
    .presentaciones li {
      display: grid;
      grid-template-columns: minmax(0, 1.4fr) auto auto auto;
      gap: var(--theme-space-2);
      align-items: center;
      padding: 9px 10px;
      border: 1px solid var(--theme-border);
      border-radius: var(--theme-radius-md);
      background: var(--theme-surface-raised);
      font-size: var(--theme-font-size-sm);
    }
    .pres-codigo, .pres-unidad { font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); font-variant-numeric: tabular-nums; }
    @media (max-width: 720px) {
      .form-grid { grid-template-columns: 1fr; }
      .presentaciones li { grid-template-columns: 1fr; }
    }
  `],
})
export class CatalogoComponent implements OnInit {
  private readonly svc = inject(InsumosService);
  private readonly auth = inject(AuthService);

  readonly insumos = signal<Insumo[]>([]);
  readonly total = signal(0);
  readonly pagina = signal(0);
  readonly paginas = signal(1);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly formVisible = signal(false);
  readonly editandoId = signal<number | null>(null);
  readonly detalle = signal<InsumoDetalle | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');
  importaciones: ImportacionInsumo[] = [];
  importando = false;

  readonly pageSize = 50;

  q = '';
  soloActivos = true;
  form = this.formVacio();
  private timer?: ReturnType<typeof setTimeout>;

  get paginasCalculadas(): number {
    return this.paginas();
  }

  ngOnInit(): void {
    this.cargar(0);
    if (this.puedeVerLog()) this.cargarImportaciones();
  }

  puedeEditar(): boolean {
    return this.auth.tienePermiso('catalogo_escribir');
  }

  puedeVerLog(): boolean {
    return this.auth.tienePermiso('lista_basica_ver');
  }

  cargarImportaciones(): void {
    this.svc.listarImportaciones({ tipo: 'catalogo', limit: 10 }).subscribe({
      next: (r: ImportacionInsumoListResponse) => (this.importaciones = r.items),
      error: () => (this.importaciones = []),
    });
  }

  onBuscar(valor: string): void {
    this.q = valor;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.cargar(0), 300);
  }

  cargar(pagina: number): void {
    if (this.cargando()) return;
    const destino = Math.max(0, pagina);
    this.cargando.set(true);
    this.error.set('');

    this.svc
      .listarInsumos({
        q: this.q.trim() || undefined,
        activo: this.soloActivos ? true : undefined,
        skip: destino * this.pageSize,
        limit: this.pageSize,
      })
      .subscribe({
        next: (r: InsumoListResponse) => {
          this.insumos.set(r.items ?? []);
          this.total.set(r.total ?? 0);
          this.pagina.set(destino);
          this.paginas.set(Math.max(1, Math.ceil((r.total ?? 0) / this.pageSize)));
          this.cargando.set(false);
        },
        error: () => {
          this.error.set('No se pudo cargar el catálogo. Intenta de nuevo.');
          this.cargando.set(false);
        },
      });
  }

  nuevo(): void {
    this.form = this.formVacio();
    this.editandoId.set(null);
    this.formVisible.set(true);
  }

  editar(insumo: Insumo): void {
    this.form = {
      renglon: insumo.renglon,
      codigo_insumo: insumo.codigo_insumo,
      nombre: insumo.nombre,
      caracteristicas: insumo.caracteristicas,
      activo: insumo.activo,
    };
    this.editandoId.set(insumo.id);
    this.formVisible.set(true);
  }

  cerrarForm(): void {
    this.formVisible.set(false);
    this.editandoId.set(null);
  }

  guardar(): void {
    if (this.guardando()) return;
    if (!this.form.renglon.trim() || !this.form.codigo_insumo.trim() || !this.form.nombre.trim()) {
      this.error.set('Renglón, código y nombre son obligatorios.');
      return;
    }

    this.guardando.set(true);
    this.error.set('');
    const id = this.editandoId();
    const operacion = id
      ? this.svc.actualizarInsumo(id, {
          renglon: this.form.renglon.trim(),
          nombre: this.form.nombre.trim(),
          caracteristicas: this.form.caracteristicas?.trim(),
          activo: this.form.activo,
        })
      : this.svc.crearInsumo({
          renglon: this.form.renglon.trim(),
          codigo_insumo: this.form.codigo_insumo.trim(),
          nombre: this.form.nombre.trim(),
          caracteristicas: this.form.caracteristicas?.trim(),
          activo: this.form.activo,
        });

    operacion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.mensaje.set(id ? 'Insumo actualizado.' : 'Insumo creado.');
        this.cerrarForm();
        this.cargar(this.pagina());
      },
      error: () => {
        this.guardando.set(false);
        this.error.set('No se pudo guardar el insumo. Revisa los datos e intenta de nuevo.');
      },
    });
  }

  verDetalle(insumo: Insumo): void {
    this.detalle.set(null);
    this.svc.obtenerInsumo(insumo.id).subscribe({
      next: (d) => this.detalle.set(d),
      error: () => this.error.set('No se pudo cargar el detalle del insumo.'),
    });
  }

  importar(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (!archivo || this.importando) return;

    this.mensaje.set('');
    this.error.set('');
    this.importando = true;
    this.svc.importarCsv(archivo).subscribe({
      next: (r) => {
        this.importando = false;
        this.mensaje.set(
          `Importación #${r.importacion_id ?? '—'}: ${r.insumos_creados} insumo(s) creado(s), ` +
          `${r.insumos_actualizados} actualizado(s), ${r.presentaciones_creadas} presentación(es) creada(s), ` +
          `${r.presentaciones_actualizadas} actualizada(s), ${r.sin_cambios} sin cambios, ` +
          `${r.duplicados} código(s) duplicado(s) omitido(s), ${r.errores.length} error(es).`,
        );
        this.cargar(0);
        this.cargarImportaciones();
      },
      error: (err) => {
        this.importando = false;
        this.error.set(
          err?.error?.detail || 'No se pudo importar el CSV. Verifica el formato del archivo.',
        );
      },
    });
    input.value = '';
  }

  private formVacio() {
    return { renglon: '', codigo_insumo: '', nombre: '', caracteristicas: '', activo: true };
  }
}
