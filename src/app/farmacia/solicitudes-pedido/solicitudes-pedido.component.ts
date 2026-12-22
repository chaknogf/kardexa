import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InsumosService } from '../../insumos/insumos.service';
import { AuthService } from '../../service/auth.service';
import { PresentacionPickerComponent } from '../../insumos/presentacion-picker/presentacion-picker.component';
import { PROCESO_STYLES } from '../../insumos/proceso-styles';
import {
  Almacen,
  AlmacenListResponse,
  DictamenTecnicoListResponse,
  OrdenCompra,
  OrdenCompraListResponse,
  Presentacion,
  RequisicionListResponse,
  SolicitudPedido,
  SolicitudPedidoCreate,
  SolicitudPedidoListResponse,
} from '../../insumos/insumos.model';

interface LineaPedido {
  presentacion: Presentacion;
  cantidad: number;
}

/**
 * Solicitud de pedido y orden de compra documental.
 *
 * La orden de compra solo respalda el documento y registra cantidades; no
 * modifica existencias hasta el ingreso a almacén con factura.
 */
@Component({
  selector: 'app-solicitudes-pedido',
  standalone: true,
  imports: [CommonModule, FormsModule, PresentacionPickerComponent],
  template: `
  <div class="page">
    <header class="page-head">
      <div>
        <p class="eyebrow">Insumos · Solicitud de pedido</p>
        <h2>Solicitud de pedido y orden de compra</h2>
        <p class="muted">
          La orden de compra es respaldo documental y registra cantidades; el stock se carga
          únicamente al ingresar a almacén con factura.
        </p>
      </div>
    </header>

    <section class="theme-card form-card" aria-label="Nueva solicitud de pedido">
      <h3 class="section-title">Nueva solicitud de pedido</h3>

      <div class="fila">
        <label class="field">
          <span class="theme-label">Dictamen técnico</span>
          <select class="theme-input" [(ngModel)]="dictamenId" name="dictamen">
            <option [ngValue]="null">Selecciona un dictamen (opcional)</option>
            @for (dt of dictamenes; track dt.id) {
              <option [ngValue]="dt.id">{{ dt.numero }} · {{ dt.estado }}</option>
            }
          </select>
        </label>

        @if (puedeConRequisicion()) {
          <label class="field">
            <span class="theme-label">Requisición</span>
            <select class="theme-input" [(ngModel)]="requisicionId" name="requisicion">
              <option [ngValue]="null">Selecciona una requisición (opcional)</option>
              @for (r of requisiciones; track r.id) {
                <option [ngValue]="r.id">{{ r.numero }} · {{ r.estado }}</option>
              }
            </select>
          </label>
        }

        <label class="field">
          <span class="theme-label">Almacén destino</span>
          <select class="theme-input" [(ngModel)]="almacenId" name="almacen">
            <option [ngValue]="null">Selecciona el almacén (opcional)</option>
            @for (a of almacenes; track a.id) {
              <option [ngValue]="a.id">{{ a.codigo }} — {{ a.nombre }}</option>
            }
          </select>
        </label>
      </div>

      <div class="field">
        <span class="theme-label">Presentación</span>
        <app-presentacion-picker [(presentacion)]="linea.presentacion" />
      </div>

      <div class="fila">
        <label class="field">
          <span class="theme-label">Cantidad solicitada</span>
          <input class="theme-input" type="number" min="0.01" step="0.01" [(ngModel)]="linea.cantidad" name="cantidad" />
        </label>
        <button
          type="button"
          class="theme-btn theme-btn--primary"
          (click)="agregarLinea()"
          [disabled]="!linea.presentacion || linea.cantidad <= 0"
        >
          Agregar
        </button>
      </div>

      @if (lineas.length) {
        <ul class="lineas" aria-label="Renglones del pedido">
          @for (l of lineas; track l.presentacion.id; let i = $index) {
            <li class="linea">
              <div class="linea-info">
                <p class="linea-title">{{ l.presentacion.insumo_nombre || l.presentacion.nombre }}</p>
                <p class="linea-sub">{{ l.presentacion.nombre }} · {{ l.presentacion.codigo_presentacion }}</p>
              </div>
              <label class="linea-campo">
                <span class="theme-label">Cantidad</span>
                <input class="theme-input" type="number" min="0.01" step="0.01" [(ngModel)]="l.cantidad" [name]="'cant-' + i" />
              </label>
              <button type="button" class="theme-btn theme-btn--ghost" (click)="quitarLinea(i)">Quitar</button>
            </li>
          }
        </ul>
      }

      <label class="checkline">
        <input type="checkbox" [(ngModel)]="crearOrdenCompra" name="crear-oc" />
        <span>Emitir orden de compra documental</span>
      </label>

      @if (crearOrdenCompra) {
        <div class="fila">
          <label class="field">
            <span class="theme-label">Número de documento de respaldo</span>
            <input class="theme-input" [(ngModel)]="documentoNumero" name="doc-numero" maxlength="50" placeholder="Ej. OC-2026-001" />
          </label>
          <label class="field">
            <span class="theme-label">Nombre / referencia del documento (opcional)</span>
            <input class="theme-input" [(ngModel)]="documentoNombre" name="doc-nombre" maxlength="255" />
          </label>
        </div>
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
        {{ guardando ? 'Guardando…' : 'Crear solicitud de pedido' }}
      </button>
    </section>

    <section class="listado" aria-label="Solicitudes de pedido">
      <div class="section-head">
        <h3 class="section-title">Solicitudes registradas</h3>
        <button type="button" class="theme-btn theme-btn--ghost" (click)="cargar()">Actualizar</button>
      </div>
      @if (!items.length) { <p class="empty">Todavía no hay solicitudes de pedido.</p> }
      @for (sp of items; track sp.id) {
        <article class="doc-card">
          <div class="doc-head">
            <div>
              <p class="doc-numero">{{ sp.numero }}</p>
              <p class="doc-meta">
                {{ sp.almacen_destino_nombre || 'Sin almacén destino' }} ·
                {{ sp.created_at | date:'dd/MM/yyyy HH:mm' }}
              </p>
            </div>
            <span class="theme-badge theme-badge--info">{{ sp.estado }}</span>
          </div>
          <ul class="doc-detalles">
            @for (d of sp.detalles; track d.id) {
              <li>
                <span>{{ d.insumo_nombre || d.presentacion_nombre || 'Presentación' }}</span>
                <span class="num">{{ d.cantidad_solicitada | number:'1.0-2' }}</span>
                <span class="detalle-sub">{{ d.presentacion_codigo }} · {{ d.presentacion_nombre }}</span>
              </li>
            }
          </ul>
        </article>
      }
    </section>

    <section class="listado" aria-label="Órdenes de compra documentales">
      <h3 class="section-title">Órdenes de compra (respaldo documental)</h3>
      @if (!ordenes.length) { <p class="empty">Todavía no hay órdenes de compra registradas.</p> }
      @for (oc of ordenes; track oc.id) {
        <article class="doc-card">
          <div class="doc-head">
            <div>
              <p class="doc-numero">{{ oc.numero }}</p>
              <p class="doc-meta">
                Documento {{ oc.documento_tipo }} {{ oc.documento_numero || oc.documento_referencia || 'sin número' }} ·
                Solicitud {{ oc.solicitud_pedido_numero || '#' + oc.solicitud_pedido_id }}
              </p>
            </div>
            <span class="theme-badge theme-badge--primary">{{ oc.estado }}</span>
          </div>
          <ul class="doc-detalles">
            @for (d of oc.detalles; track d.id) {
              <li>
                <span>{{ d.insumo_nombre || d.presentacion_nombre || 'Presentación' }}</span>
                <span class="num">{{ d.cantidad_ordenada | number:'1.0-2' }}</span>
                <span class="detalle-sub">{{ d.presentacion_codigo }} · {{ d.presentacion_nombre }}</span>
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
export class SolicitudesPedidoComponent implements OnInit {
  private svc = inject(InsumosService);
  private auth = inject(AuthService);

  readonly puedeConRequisicion = () => this.auth.tienePermiso('solicitud_pedido_con_requisicion');

  items: SolicitudPedido[] = [];
  ordenes: OrdenCompra[] = [];
  almacenes: Almacen[] = [];
  dictamenes: { id: number; numero: string; estado: string }[] = [];
  requisiciones: { id: number; numero: string; estado: string }[] = [];
  lineas: LineaPedido[] = [];

  dictamenId: number | null = null;
  requisicionId: number | null = null;
  almacenId: number | null = null;
  crearOrdenCompra = true;
  documentoNumero = '';
  documentoNombre = '';
  observaciones = '';
  linea: { presentacion: Presentacion | null; cantidad: number } = {
    presentacion: null,
    cantidad: 1,
  };
  guardando = false;
  mensaje = '';
  error = '';

  ngOnInit(): void {
    this.cargar();
    this.svc.listarAlmacenes({ limit: 100 }).subscribe({
      next: (r: AlmacenListResponse) => (this.almacenes = r.items),
      error: () => (this.error = 'No se pudieron cargar los almacenes.'),
    });
    this.svc.listarDictamenes({ limit: 100 }).subscribe({
      next: (r: DictamenTecnicoListResponse) => (this.dictamenes = r.items),
      error: () => undefined,
    });
    if (this.puedeConRequisicion()) {
      this.svc.listarRequisiciones({ limit: 100 }).subscribe({
        next: (r: RequisicionListResponse) => (this.requisiciones = r.items),
        error: () => undefined,
      });
    }
  }

  cargar(): void {
    this.svc.listarSolicitudesPedido({ limit: 100 }).subscribe({
      next: (r: SolicitudPedidoListResponse) => (this.items = r.items),
      error: () => (this.error = 'No se pudieron cargar las solicitudes de pedido.'),
    });
    this.svc.listarOrdenesCompra({ limit: 100 }).subscribe({
      next: (r: OrdenCompraListResponse) => (this.ordenes = r.items),
      error: () => undefined,
    });
  }

  agregarLinea(): void {
    const presentacion = this.linea.presentacion;
    const cantidad = Number(this.linea.cantidad);
    if (!presentacion || !Number.isFinite(cantidad) || cantidad <= 0) return;
    this.lineas = this.lineas.filter((l) => l.presentacion.id !== presentacion.id);
    this.lineas = [...this.lineas, { presentacion, cantidad }];
    this.linea = { presentacion: null, cantidad: 1 };
    this.error = '';
    this.mensaje = '';
  }

  quitarLinea(index: number): void {
    this.lineas = this.lineas.filter((_, i) => i !== index);
  }

  guardar(): void {
    this.error = '';
    this.mensaje = '';
    const body: SolicitudPedidoCreate = {
      dictamen_tecnico_id: this.dictamenId,
      requisicion_id: this.puedeConRequisicion() ? this.requisicionId : null,
      almacen_destino_id: this.almacenId,
      observaciones: this.observaciones.trim(),
      crear_orden_compra: this.crearOrdenCompra,
      documento_tipo: 'orden_compra',
      documento_numero: this.documentoNumero.trim(),
      documento_nombre: this.documentoNombre.trim(),
      detalles: this.lineas.map((l) => ({
        presentacion_id: l.presentacion.id,
        cantidad_solicitada: Number(l.cantidad),
      })),
    };
    this.guardando = true;
    this.svc.crearSolicitudPedido(body).subscribe({
      next: (sp) => {
        this.guardando = false;
        this.mensaje = `Solicitud de pedido ${sp.numero} registrada.`;
        this.lineas = [];
        this.documentoNumero = '';
        this.documentoNombre = '';
        this.observaciones = '';
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err?.error?.detail || 'No se pudo crear la solicitud de pedido.';
      },
    });
  }
}
