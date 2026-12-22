import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InsumosService } from '../../insumos/insumos.service';
import { AuthService } from '../../service/auth.service';
import { PROCESO_STYLES } from '../../insumos/proceso-styles';
import {
  Almacen,
  AlmacenListResponse,
  InventarioACiegas,
  InventarioACiegasCreate,
  InventarioACiegasListResponse,
  Lote,
  LoteListResponse,
} from '../../insumos/insumos.model';

interface LineaConteo {
  lote: Lote;
  cantidad_contada: number | null;
}

/** Conteo físico a ciegas (auxiliar) y rectificación (estadística de farmacia). */
@Component({
  selector: 'app-inventario-a-ciegas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="page">
    <header class="page-head">
      <div>
        <p class="eyebrow">Farmacia · Inventario a ciegas</p>
        <h2>Inventario a ciegas</h2>
        <p class="muted">
          @if (puedeRectificar()) {
            Compara el conteo del auxiliar contra el stock del sistema y rectifica el inventario.
          } @else {
            Cuenta el stock físico sin consultar las existencias registradas en el sistema.
          }
        </p>
      </div>
    </header>

    @if (puedeRegistrar()) {
      <section class="theme-card form-card" aria-label="Nuevo conteo a ciegas">
        <h3 class="section-title">Registrar conteo</h3>

        <div class="fila">
          <label class="field">
            <span class="theme-label">Almacén</span>
            <select class="theme-input" [(ngModel)]="almacenId" name="almacen">
              <option [ngValue]="null">Selecciona el almacén</option>
              @for (a of almacenes; track a.id) {
                <option [ngValue]="a.id">{{ a.codigo }} — {{ a.nombre }}</option>
              }
            </select>
          </label>
          <button
            type="button"
            class="theme-btn theme-btn--primary"
            (click)="cargarLotes()"
            [disabled]="!almacenId || cargandoLotes"
          >
            {{ cargandoLotes ? 'Cargando…' : 'Cargar lotes' }}
          </button>
        </div>

        @if (lineas.length) {
          <div class="tabla-wrap">
            <table class="theme-table">
              <thead>
                <tr>
                  <th scope="col">Insumo</th>
                  <th scope="col">Presentación</th>
                  <th scope="col">Lote</th>
                  <th scope="col" class="num">Cantidad contada</th>
                </tr>
              </thead>
              <tbody>
                @for (l of lineas; track l.lote.id; let i = $index) {
                  <tr>
                    <td>{{ l.lote.insumo_nombre || 'Insumo sin nombre' }}</td>
                    <td>{{ l.lote.presentacion_nombre || '—' }}</td>
                    <td>{{ l.lote.numero_lote || '—' }}</td>
                    <td class="num">
                      <input
                        class="theme-input input-cantidad"
                        type="number"
                        min="0"
                        step="0.01"
                        [(ngModel)]="l.cantidad_contada"
                        [name]="'contada-' + i"
                        aria-label="Cantidad contada"
                      />
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else if (almacenId) {
          <p class="empty">Pulsa “Cargar lotes” para registrar el conteo físico.</p>
        }

        <label class="field">
          <span class="theme-label">Observaciones (opcional)</span>
          <textarea class="theme-input" rows="2" maxlength="500" [(ngModel)]="observaciones" name="observaciones"></textarea>
        </label>

        @if (error) { <p class="alerta alerta--error" role="alert">{{ error }}</p> }
        @if (mensaje) { <p class="alerta alerta--ok" role="status">{{ mensaje }}</p> }

        <button
          type="button"
          class="theme-btn theme-btn--primary"
          (click)="guardar()"
          [disabled]="guardando || !puedeGuardar()"
        >
          {{ guardando ? 'Guardando…' : 'Guardar conteo' }}
        </button>
      </section>
    }

    <section class="listado" aria-label="Inventarios a ciegas registrados">
      <div class="section-head">
        <h3 class="section-title">Inventarios registrados</h3>
        <button type="button" class="theme-btn theme-btn--ghost" (click)="cargar()">Actualizar</button>
      </div>
      @if (!items.length) { <p class="empty">Todavía no hay inventarios a ciegas.</p> }
      @for (ic of items; track ic.id) {
        <article class="doc-card">
          <div class="doc-head">
            <div>
              <p class="doc-numero">{{ ic.numero }}</p>
              <p class="doc-meta">
                {{ ic.almacen_nombre || 'Almacén' }} · {{ ic.created_at | date:'dd/MM/yyyy HH:mm' }}
              </p>
            </div>
            <span class="theme-badge" [ngClass]="ic.estado === 'rectificado' ? 'theme-badge--success' : 'theme-badge--warning'">
              {{ ic.estado }}
            </span>
          </div>
          <ul class="doc-detalles">
            @for (d of ic.detalles; track d.id) {
              <li>
                <span>{{ d.insumo_nombre || d.presentacion_nombre || 'Lote #' + d.lote_id }}</span>
                <span class="num">
                  {{ d.cantidad_contada | number:'1.0-2' }}
                  @if (d.diferencia !== null && d.diferencia !== undefined) {
                    · dif {{ d.diferencia | number:'1.0-2' }}
                  }
                </span>
                <span class="detalle-sub">Lote {{ d.lote_numero || '—' }}</span>
              </li>
            }
          </ul>
          @if (puedeRectificar() && ic.estado === 'conteo') {
            <div class="acciones">
              <button type="button" class="theme-btn theme-btn--primary" (click)="rectificar(ic)">
                Rectificar inventario
              </button>
            </div>
          }
        </article>
      }
    </section>
  </div>
  `,
  styles: [PROCESO_STYLES + `
    .input-cantidad { max-width: 8rem; text-align: right; }
  `],
})
export class InventarioACiegasComponent implements OnInit {
  private svc = inject(InsumosService);
  private auth = inject(AuthService);

  readonly puedeRegistrar = () => this.auth.tienePermiso('inventario_a_ciegas_registrar');
  readonly puedeRectificar = () => this.auth.tienePermiso('inventario_a_ciegas_rectificar');

  items: InventarioACiegas[] = [];
  almacenes: Almacen[] = [];
  lineas: LineaConteo[] = [];
  almacenId: number | null = null;
  observaciones = '';
  cargandoLotes = false;
  guardando = false;
  mensaje = '';
  error = '';

  ngOnInit(): void {
    this.cargar();
    this.svc.listarAlmacenes({ limit: 100 }).subscribe({
      next: (r: AlmacenListResponse) => (this.almacenes = r.items),
      error: () => (this.error = 'No se pudieron cargar los almacenes.'),
    });
  }

  cargar(): void {
    this.svc.listarInventariosACiegas({ limit: 100 }).subscribe({
      next: (r: InventarioACiegasListResponse) => (this.items = r.items),
      error: () => (this.error = 'No se pudieron cargar los inventarios a ciegas.'),
    });
  }

  cargarLotes(): void {
    if (!this.almacenId) return;
    this.cargandoLotes = true;
    this.error = '';
    this.svc.listarLotes({ almacen_id: this.almacenId, activo: true, limit: 200 }).subscribe({
      next: (r: LoteListResponse) => {
        this.cargandoLotes = false;
        this.lineas = r.items.map((lote) => ({ lote, cantidad_contada: null }));
      },
      error: (err) => {
        this.cargandoLotes = false;
        this.error = err?.error?.detail || 'No se pudieron cargar los lotes del almacén.';
      },
    });
  }

  puedeGuardar(): boolean {
    return (
      this.almacenId != null &&
      this.lineas.length > 0 &&
      this.lineas.every((l) => l.cantidad_contada != null && Number(l.cantidad_contada) >= 0)
    );
  }

  guardar(): void {
    this.error = '';
    this.mensaje = '';
    const body: InventarioACiegasCreate = {
      almacen_id: this.almacenId as number,
      observaciones: this.observaciones.trim(),
      detalles: this.lineas.map((l) => ({
        lote_id: l.lote.id,
        cantidad_contada: Number(l.cantidad_contada),
      })),
    };
    this.guardando = true;
    this.svc.crearInventarioACiegas(body).subscribe({
      next: (ic) => {
        this.guardando = false;
        this.mensaje = `Conteo ${ic.numero} registrado para rectificación.`;
        this.lineas = [];
        this.observaciones = '';
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err?.error?.detail || 'No se pudo guardar el conteo.';
      },
    });
  }

  rectificar(ic: InventarioACiegas): void {
    this.error = '';
    this.mensaje = '';
    this.svc.rectificarInventarioACiegas(ic.id).subscribe({
      next: () => {
        this.mensaje = `Inventario ${ic.numero} rectificado; stock y kardex actualizados.`;
        this.cargar();
      },
      error: (err) => (this.error = err?.error?.detail || 'No se pudo rectificar el inventario.'),
    });
  }
}
