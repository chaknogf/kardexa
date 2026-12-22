import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InsumosService } from '../../insumos/insumos.service';
import { AuthService } from '../../service/auth.service';
import { PROCESO_STYLES } from '../../insumos/proceso-styles';
import {
  Almacen,
  AlmacenListResponse,
  Devolucion,
  DevolucionCreate,
  DevolucionListResponse,
  Lote,
  LoteListResponse,
} from '../../insumos/insumos.model';

interface LineaDevolucion {
  lote: Lote;
  cantidad: number;
}

/**
 * Devoluciones entre almacenes o desde un servicio.
 *
 * Descuenta el lote de origen y recarga (o crea) el lote en el almacén
 * destino, dejando el movimiento en el kardex con referencia a la devolución.
 */
@Component({
  selector: 'app-devoluciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="page">
    <header class="page-head">
      <div>
        <p class="eyebrow">Insumos · Devoluciones</p>
        <h2>Devoluciones</h2>
        <p class="muted">Devuelve insumos de un almacén o servicio a su almacén destino.</p>
      </div>
    </header>

    <section class="theme-card form-card" aria-label="Nueva devolución">
      <h3 class="section-title">Registrar devolución</h3>

      <div class="fila">
        <label class="field">
          <span class="theme-label">Almacén de origen</span>
          <select class="theme-input" [(ngModel)]="almacenOrigenId" name="origen" (ngModelChange)="cargarLotes()">
            <option [ngValue]="null">Selecciona el almacén de origen</option>
            @for (a of almacenes; track a.id) {
              <option [ngValue]="a.id">{{ a.codigo }} — {{ a.nombre }}</option>
            }
          </select>
        </label>
        <label class="field">
          <span class="theme-label">Almacén destino</span>
          <select class="theme-input" [(ngModel)]="almacenDestinoId" name="destino">
            <option [ngValue]="null">Selecciona el almacén destino</option>
            @for (a of almacenes; track a.id) {
              <option [ngValue]="a.id">{{ a.codigo }} — {{ a.nombre }}</option>
            }
          </select>
        </label>
      </div>

      <div class="fila">
        <label class="field">
          <span class="theme-label">Lote a devolver</span>
          <select class="theme-input" [(ngModel)]="loteId" name="lote">
            <option [ngValue]="null">Selecciona un lote</option>
            @for (l of lotes; track l.id) {
              <option [ngValue]="l.id">
                {{ l.insumo_nombre || 'Insumo' }} · {{ l.presentacion_nombre || 'Presentación' }} · Lote {{ l.numero_lote }}
              </option>
            }
          </select>
        </label>
        <label class="field">
          <span class="theme-label">Cantidad</span>
          <input class="theme-input" type="number" min="0.01" step="0.01" [(ngModel)]="cantidad" name="cantidad" />
        </label>
        <button
          type="button"
          class="theme-btn theme-btn--primary"
          (click)="agregarLinea()"
          [disabled]="!loteId || cantidad <= 0"
        >
          Agregar
        </button>
      </div>

      @if (lineas.length) {
        <ul class="lineas" aria-label="Lotes a devolver">
          @for (l of lineas; track l.lote.id; let i = $index) {
            <li class="linea">
              <div class="linea-info">
                <p class="linea-title">{{ l.lote.insumo_nombre || l.lote.presentacion_nombre || 'Insumo' }}</p>
                <p class="linea-sub">{{ l.lote.presentacion_nombre || 'Presentación' }} · Lote {{ l.lote.numero_lote || '—' }}</p>
              </div>
              <label class="linea-campo">
                <span class="theme-label">Cantidad</span>
                <input class="theme-input" type="number" min="0.01" step="0.01" [(ngModel)]="l.cantidad" [name]="'dev-' + i" />
              </label>
              <button type="button" class="theme-btn theme-btn--ghost" (click)="quitarLinea(i)">Quitar</button>
            </li>
          }
        </ul>
      }

      <label class="field">
        <span class="theme-label">Motivo</span>
        <textarea class="theme-input" rows="2" maxlength="500" [(ngModel)]="motivo" name="motivo"></textarea>
      </label>

      @if (error) { <p class="alerta alerta--error" role="alert">{{ error }}</p> }
      @if (mensaje) { <p class="alerta alerta--ok" role="status">{{ mensaje }}</p> }

      <button
        type="button"
        class="theme-btn theme-btn--primary"
        (click)="guardar()"
        [disabled]="guardando || !almacenDestinoId || !lineas.length"
      >
        {{ guardando ? 'Registrando…' : 'Registrar devolución' }}
      </button>
    </section>

    <section class="listado" aria-label="Devoluciones registradas">
      <div class="section-head">
        <h3 class="section-title">Devoluciones registradas</h3>
        <button type="button" class="theme-btn theme-btn--ghost" (click)="cargar()">Actualizar</button>
      </div>
      @if (!items.length) { <p class="empty">Todavía no hay devoluciones registradas.</p> }
      @for (d of items; track d.id) {
        <article class="doc-card">
          <div class="doc-head">
            <div>
              <p class="doc-numero">{{ d.numero }}</p>
              <p class="doc-meta">
                {{ d.almacen_origen_nombre || 'Origen no indicado' }} → {{ d.almacen_destino_nombre || 'Almacén destino' }} ·
                {{ d.created_at | date:'dd/MM/yyyy HH:mm' }}
              </p>
            </div>
            <span class="theme-badge theme-badge--info">{{ d.estado }}</span>
          </div>
          <ul class="doc-detalles">
            @for (det of d.detalles; track det.id) {
              <li>
                <span>{{ det.insumo_nombre || det.presentacion_nombre || 'Insumo' }}</span>
                <span class="num">{{ det.cantidad | number:'1.0-2' }}</span>
                <span class="detalle-sub">Lote {{ det.lote_numero || '—' }}</span>
              </li>
            }
          </ul>
          @if (d.motivo) { <p class="doc-obs">Motivo: {{ d.motivo }}</p> }
        </article>
      }
    </section>
  </div>
  `,
  styles: [PROCESO_STYLES],
})
export class DevolucionesComponent implements OnInit {
  private svc = inject(InsumosService);
  private auth = inject(AuthService);

  items: Devolucion[] = [];
  almacenes: Almacen[] = [];
  lotes: Lote[] = [];
  lineas: LineaDevolucion[] = [];
  almacenOrigenId: number | null = null;
  almacenDestinoId: number | null = null;
  loteId: number | null = null;
  cantidad = 1;
  motivo = '';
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
    this.svc.listarDevoluciones({ limit: 100 }).subscribe({
      next: (r: DevolucionListResponse) => (this.items = r.items),
      error: () => (this.error = 'No se pudieron cargar las devoluciones.'),
    });
  }

  cargarLotes(): void {
    if (!this.almacenOrigenId) {
      this.lotes = [];
      return;
    }
    const params: any = { almacen_id: this.almacenOrigenId, activo: true, limit: 200 };
    if (this.auth.tienePermiso('stock_ver')) params.con_stock = true;
    this.svc.listarLotes(params).subscribe({
      next: (r: LoteListResponse) => {
        this.lotes = r.items;
        this.loteId = null;
      },
      error: (err) => (this.error = err?.error?.detail || 'No se pudieron cargar los lotes.'),
    });
  }

  agregarLinea(): void {
    const lote = this.lotes.find((l) => l.id === this.loteId);
    const cantidad = Number(this.cantidad);
    if (!lote || !Number.isFinite(cantidad) || cantidad <= 0) return;
    this.lineas = this.lineas.filter((l) => l.lote.id !== lote.id);
    this.lineas = [...this.lineas, { lote, cantidad }];
    this.loteId = null;
    this.cantidad = 1;
    this.error = '';
    this.mensaje = '';
  }

  quitarLinea(index: number): void {
    this.lineas = this.lineas.filter((_, i) => i !== index);
  }

  guardar(): void {
    this.error = '';
    this.mensaje = '';
    if (!this.almacenDestinoId) {
      this.error = 'Selecciona el almacén destino.';
      return;
    }
    const body: DevolucionCreate = {
      almacen_origen_id: this.almacenOrigenId,
      almacen_destino_id: this.almacenDestinoId,
      motivo: this.motivo.trim(),
      detalles: this.lineas.map((l) => ({
        lote_id: l.lote.id,
        cantidad: Number(l.cantidad),
      })),
    };
    this.guardando = true;
    this.svc.crearDevolucion(body).subscribe({
      next: (d) => {
        this.guardando = false;
        this.mensaje = `Devolución ${d.numero} registrada y kardex actualizado.`;
        this.lineas = [];
        this.motivo = '';
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err?.error?.detail || 'No se pudo registrar la devolución.';
      },
    });
  }
}
