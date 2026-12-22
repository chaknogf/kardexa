import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InsumosService } from '../../insumos/insumos.service';
import { PresentacionPickerComponent } from '../../insumos/presentacion-picker/presentacion-picker.component';
import { PROCESO_STYLES } from '../../insumos/proceso-styles';
import {
  Almacen,
  AlmacenListResponse,
  IngresoAlmacen,
  IngresoAlmacenCreate,
  IngresoAlmacenListResponse,
  OrdenCompraListResponse,
  Presentacion,
} from '../../insumos/insumos.model';

interface LineaIngreso {
  presentacion: Presentacion;
  numero_lote: string;
  fecha_vencimiento: string | null;
  cantidad_real: number;
  costo_unitario: number;
}

/** Ingreso a almacén: factura obligatoria, cantidad real y apertura de kardex. */
@Component({
  selector: 'app-ingresos-almacen',
  standalone: true,
  imports: [CommonModule, FormsModule, PresentacionPickerComponent],
  template: `
  <div class="page">
    <header class="page-head">
      <div>
        <p class="eyebrow">Bodega · Ingreso a almacén</p>
        <h2>Ingreso a almacén</h2>
        <p class="muted">
          Respaldado por factura: fija la cantidad real de existencia, crea el lote y registra el kardex.
        </p>
      </div>
    </header>

    <section class="theme-card form-card" aria-label="Nuevo ingreso a almacén">
      <h3 class="section-title">Registrar ingreso</h3>

      <div class="fila">
        <label class="field">
          <span class="theme-label">Almacén de ingreso</span>
          <select class="theme-input" [(ngModel)]="almacenId" name="almacen" [attr.aria-invalid]="intentado && !almacenId">
            <option [ngValue]="null">Selecciona el almacén</option>
            @for (a of almacenes; track a.id) {
              <option [ngValue]="a.id">{{ a.codigo }} — {{ a.nombre }}</option>
            }
          </select>
          @if (intentado && !almacenId) { <span class="error">Selecciona el almacén.</span> }
        </label>

        <label class="field">
          <span class="theme-label">Orden de compra (opcional)</span>
          <select class="theme-input" [(ngModel)]="ordenCompraId" name="oc">
            <option [ngValue]="null">Sin orden de compra</option>
            @for (oc of ordenes; track oc.id) {
              <option [ngValue]="oc.id">{{ oc.numero }} · {{ oc.documento_numero || 'sin documento' }}</option>
            }
          </select>
        </label>
      </div>

      <div class="fila">
        <label class="field">
          <span class="theme-label">Tipo de documento</span>
          <select class="theme-input" [(ngModel)]="documentoTipo" name="doc-tipo">
            <option value="factura">Factura</option>
            <option value="nota_ingreso">Nota de ingreso</option>
          </select>
        </label>
        <label class="field">
          <span class="theme-label">Número de factura / documento</span>
          <input class="theme-input" [(ngModel)]="documentoNumero" name="doc-numero" maxlength="50" placeholder="Ej. FAC-001234" />
          @if (intentado && !documentoNumero.trim()) { <span class="error">El documento de respaldo es obligatorio.</span> }
        </label>
        <label class="field">
          <span class="theme-label">Nombre del documento (opcional)</span>
          <input class="theme-input" [(ngModel)]="documentoNombre" name="doc-nombre" maxlength="255" />
        </label>
      </div>

      <div class="field">
        <span class="theme-label">Presentación</span>
        <app-presentacion-picker [(presentacion)]="linea.presentacion" />
      </div>

      <div class="fila">
        <label class="field">
          <span class="theme-label">Número de lote</span>
          <input class="theme-input" [(ngModel)]="linea.numero_lote" name="numero-lote" maxlength="50" />
        </label>
        <label class="field">
          <span class="theme-label">Vencimiento</span>
          <input class="theme-input" type="date" [(ngModel)]="linea.fecha_vencimiento" name="vencimiento" />
        </label>
        <label class="field">
          <span class="theme-label">Cantidad real</span>
          <input class="theme-input" type="number" min="0.01" step="0.01" [(ngModel)]="linea.cantidad_real" name="cantidad-real" />
        </label>
        <label class="field">
          <span class="theme-label">Costo unitario</span>
          <input class="theme-input" type="number" min="0" step="0.01" [(ngModel)]="linea.costo_unitario" name="costo" />
        </label>
      </div>

      <button
        type="button"
        class="theme-btn theme-btn--primary"
        (click)="agregarLinea()"
        [disabled]="!linea.presentacion || linea.cantidad_real <= 0"
      >
        Agregar renglón
      </button>

      @if (lineas.length) {
        <ul class="lineas" aria-label="Renglones del ingreso">
          @for (l of lineas; track $index) {
            <li class="linea">
              <div class="linea-info">
                <p class="linea-title">{{ l.presentacion.insumo_nombre || l.presentacion.nombre }}</p>
                <p class="linea-sub">
                  Lote {{ l.numero_lote || '—' }} · {{ l.presentacion.nombre }} · {{ l.presentacion.codigo_presentacion }}
                </p>
              </div>
              <div class="fila">
                <label class="linea-campo">
                  <span class="theme-label">Cant. real</span>
                  <input class="theme-input" type="number" min="0.01" step="0.01" [(ngModel)]="l.cantidad_real" [name]="'cr-' + $index" />
                </label>
                <label class="linea-campo">
                  <span class="theme-label">Costo</span>
                  <input class="theme-input" type="number" min="0" step="0.01" [(ngModel)]="l.costo_unitario" [name]="'cu-' + $index" />
                </label>
              </div>
              <button type="button" class="theme-btn theme-btn--ghost" (click)="quitarLinea($index)">Quitar</button>
            </li>
          }
        </ul>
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
        [disabled]="guardando || !lineas.length"
      >
        {{ guardando ? 'Registrando…' : 'Registrar ingreso a almacén' }}
      </button>
    </section>

    <section class="listado" aria-label="Ingresos a almacén registrados">
      <div class="section-head">
        <h3 class="section-title">Ingresos registrados</h3>
        <button type="button" class="theme-btn theme-btn--ghost" (click)="cargar()">Actualizar</button>
      </div>
      @if (!items.length) { <p class="empty">Todavía no hay ingresos a almacén.</p> }
      @for (ia of items; track ia.id) {
        <article class="doc-card">
          <div class="doc-head">
            <div>
              <p class="doc-numero">{{ ia.numero }}</p>
              <p class="doc-meta">
                {{ ia.almacen_nombre || 'Almacén' }} · {{ ia.documento_tipo }} {{ ia.documento_numero }} ·
                {{ ia.created_at | date:'dd/MM/yyyy HH:mm' }}
              </p>
            </div>
            @if (ia.orden_compra_numero) {
              <span class="theme-badge theme-badge--info">OC {{ ia.orden_compra_numero }}</span>
            }
          </div>
          <ul class="doc-detalles">
            @for (d of ia.detalles; track d.id) {
              <li>
                <span>{{ d.insumo_nombre || d.presentacion_nombre || 'Presentación' }}</span>
                <span class="num">{{ d.cantidad_real | number:'1.0-2' }}</span>
                <span class="detalle-sub">Lote {{ d.numero_lote || '—' }} · {{ d.presentacion_codigo }}</span>
              </li>
            }
          </ul>
        </article>
      }
    </section>
  </div>
  `,
  styles: [PROCESO_STYLES],
})
export class IngresosAlmacenComponent implements OnInit {
  private svc = inject(InsumosService);

  items: IngresoAlmacen[] = [];
  almacenes: Almacen[] = [];
  ordenes: { id: number; numero: string; documento_numero: string }[] = [];
  lineas: LineaIngreso[] = [];

  almacenId: number | null = null;
  ordenCompraId: number | null = null;
  documentoTipo = 'factura';
  documentoNumero = '';
  documentoNombre = '';
  observaciones = '';
  linea: {
    presentacion: Presentacion | null;
    numero_lote: string;
    fecha_vencimiento: string | null;
    cantidad_real: number;
    costo_unitario: number;
  } = this.lineaVacia();
  intentado = false;
  guardando = false;
  mensaje = '';
  error = '';

  ngOnInit(): void {
    this.cargar();
    this.svc.listarAlmacenes({ limit: 100 }).subscribe({
      next: (r: AlmacenListResponse) => (this.almacenes = r.items),
      error: () => (this.error = 'No se pudieron cargar los almacenes.'),
    });
    this.svc.listarOrdenesCompra({ limit: 100 }).subscribe({
      next: (r: OrdenCompraListResponse) => (this.ordenes = r.items),
      error: () => undefined,
    });
  }

  cargar(): void {
    this.svc.listarIngresosAlmacen({ limit: 100 }).subscribe({
      next: (r: IngresoAlmacenListResponse) => (this.items = r.items),
      error: () => (this.error = 'No se pudieron cargar los ingresos a almacén.'),
    });
  }

  lineaVacia() {
    return {
      presentacion: null as Presentacion | null,
      numero_lote: '',
      fecha_vencimiento: null as string | null,
      cantidad_real: 1,
      costo_unitario: 0,
    };
  }

  agregarLinea(): void {
    const presentacion = this.linea.presentacion;
    const cantidad = Number(this.linea.cantidad_real);
    if (!presentacion || !Number.isFinite(cantidad) || cantidad <= 0) return;
    this.lineas = [...this.lineas, {
      presentacion,
      numero_lote: this.linea.numero_lote.trim(),
      fecha_vencimiento: this.linea.fecha_vencimiento,
      cantidad_real: cantidad,
      costo_unitario: Number(this.linea.costo_unitario) || 0,
    }];
    this.linea = this.lineaVacia();
    this.error = '';
    this.mensaje = '';
  }

  quitarLinea(index: number): void {
    this.lineas = this.lineas.filter((_, i) => i !== index);
  }

  guardar(): void {
    this.intentado = true;
    this.error = '';
    this.mensaje = '';
    if (!this.almacenId) {
      this.error = 'Selecciona el almacén de ingreso.';
      return;
    }
    if (!this.documentoNumero.trim()) {
      this.error = 'El número de factura o documento de respaldo es obligatorio.';
      return;
    }
    const body: IngresoAlmacenCreate = {
      orden_compra_id: this.ordenCompraId,
      almacen_id: this.almacenId,
      documento_tipo: this.documentoTipo,
      documento_numero: this.documentoNumero.trim(),
      documento_nombre: this.documentoNombre.trim(),
      observaciones: this.observaciones.trim(),
      detalles: this.lineas.map((l) => ({
        presentacion_id: l.presentacion.id,
        numero_lote: l.numero_lote,
        fecha_vencimiento: l.fecha_vencimiento,
        cantidad_real: Number(l.cantidad_real),
        costo_unitario: Number(l.costo_unitario) || 0,
      })),
    };
    this.guardando = true;
    this.svc.crearIngresoAlmacen(body).subscribe({
      next: (ia) => {
        this.guardando = false;
        this.intentado = false;
        this.mensaje = `Ingreso ${ia.numero} registrado con factura ${ia.documento_numero}.`;
        this.lineas = [];
        this.documentoNumero = '';
        this.documentoNombre = '';
        this.observaciones = '';
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err?.error?.detail || 'No se pudo registrar el ingreso a almacén.';
      },
    });
  }
}
