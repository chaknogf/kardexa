import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InsumosService } from '../../insumos/insumos.service';
import { AuthService } from '../../service/auth.service';
import { ROLES } from '../../service/permisos';
import { PROCESO_STYLES } from '../../insumos/proceso-styles';
import {
  ReporteMovimientosServicios,
  ReporteMovimientosTurno,
  ReporteServicio,
  ReporteStocks,
} from '../../insumos/insumos.model';

/** Reportes habilitados según el rol: turno, movimientos de servicios y stocks. */
@Component({
  selector: 'app-reportes-roles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="page">
    <header class="page-head">
      <div>
        <p class="eyebrow">Insumos · Reportes por rol</p>
        <h2>Reportes por rol</h2>
        <p class="muted">Cada rol consulta únicamente los reportes autorizados para su función.</p>
      </div>
    </header>

    @if (error) { <p class="alerta alerta--error" role="alert">{{ error }}</p> }

    @if (puedeVerTurno()) {
      <section class="theme-card" aria-label="Reporte de movimientos del turno">
        <div class="section-head">
          <h3 class="section-title">Movimientos del turno</h3>
          <button type="button" class="theme-btn theme-btn--ghost" (click)="cargarTurno()">Actualizar</button>
        </div>
        @if (turno) {
          <p class="doc-meta">
            Desde {{ turno.desde | date:'dd/MM/yyyy HH:mm' }} ·
            {{ turno.entradas }} entradas · {{ turno.salidas }} salidas ·
            {{ turno.total_movimientos }} movimientos
          </p>
          @if (!turno.items.length) {
            <p class="empty">No hay movimientos registrados en el turno.</p>
          } @else {
            <div class="tabla-wrap">
              <table class="theme-table">
                <thead>
                  <tr>
                    <th scope="col">Fecha</th>
                    <th scope="col">Insumo</th>
                    <th scope="col">Almacén</th>
                    <th scope="col">Tipo</th>
                    <th scope="col" class="num">Cantidad</th>
                    @if (puedeVerStock()) { <th scope="col" class="num">Saldo</th> }
                  </tr>
                </thead>
                <tbody>
                  @for (m of turno.items; track m.id) {
                    <tr>
                      <td>{{ m.fecha | date:'dd/MM/yy HH:mm' }}</td>
                      <td>{{ m.insumo_nombre || m.presentacion_nombre || 'Insumo' }}</td>
                      <td>{{ m.almacen_nombre || '—' }}</td>
                      <td>{{ m.tipo_movimiento }}</td>
                      <td class="num">{{ m.cantidad | number:'1.0-2' }}</td>
                      @if (puedeVerStock()) {
                        <td class="num">{{ m.saldo_resultante | number:'1.0-2' }}</td>
                      }
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
      </section>
    }

    @if (puedeVerServicioPropio()) {
      <section class="theme-card" aria-label="Reporte del servicio">
        <div class="section-head">
          <h3 class="section-title">Reporte de servicio</h3>
          <button type="button" class="theme-btn theme-btn--ghost" (click)="cargarServicioPropio()">Actualizar</button>
        </div>
        @if (servicioPropio) {
          <p class="doc-meta">
            {{ servicioPropio.total_asignaciones }} asignación(es) ·
            {{ servicioPropio.total_unidades | number:'1.0-2' }} unidad(es) asignadas
          </p>
          @if (!servicioPropio.items.length) {
            <p class="empty">No has registrado asignaciones de insumos a pacientes.</p>
          } @else {
            <ul class="doc-detalles">
              @for (a of servicioPropio.items; track a.id) {
                <li>
                  <span>{{ a.paciente_nombre || 'Paciente #' + a.paciente_id }} · {{ a.numero }}</span>
                  <span>{{ a.tipo_servicio }} · {{ a.detalles.length }} renglón(es)</span>
                  <span class="detalle-sub">{{ a.created_at | date:'dd/MM/yyyy HH:mm' }}</span>
                </li>
              }
            </ul>
          }
        }
      </section>
    }

    @if (puedeVerServicios()) {
      <section class="theme-card" aria-label="Movimientos de servicios de enfermería">
        <div class="section-head">
          <h3 class="section-title">Movimientos de jefes de servicios</h3>
          <button type="button" class="theme-btn theme-btn--ghost" (click)="cargarServicios()">Actualizar</button>
        </div>
        @if (servicios) {
          <p class="doc-meta">{{ servicios.total_asignaciones }} asignación(es) registradas</p>
          @if (!servicios.items.length) {
            <p class="empty">Todavía no hay asignaciones de insumos a pacientes.</p>
          } @else {
            <ul class="doc-detalles">
              @for (a of servicios.items; track a.id) {
                <li>
                  <span>{{ a.paciente_nombre || 'Paciente #' + a.paciente_id }} · {{ a.numero }}</span>
                  <span>{{ a.tipo_servicio }} · {{ a.detalles.length }} renglón(es)</span>
                  <span class="detalle-sub">{{ a.created_at | date:'dd/MM/yyyy HH:mm' }}</span>
                </li>
              }
            </ul>
          }
        }
      </section>
    }

    @if (puedeVerStocks()) {
      <section class="theme-card" aria-label="Existencias por almacén">
        <div class="section-head">
          <h3 class="section-title">Existencias por almacén</h3>
          <button type="button" class="theme-btn theme-btn--ghost" (click)="cargarStocks()">Actualizar</button>
        </div>
        @if (stocks) {
          @if (!stocks.items.length) {
            <p class="empty">No hay almacenes activos.</p>
          } @else {
            <div class="tabla-wrap">
              <table class="theme-table">
                <thead>
                  <tr>
                    <th scope="col">Almacén</th>
                    <th scope="col">Tipo</th>
                    <th scope="col" class="num">Presentaciones</th>
                    <th scope="col" class="num">Cantidad total</th>
                  </tr>
                </thead>
                <tbody>
                  @for (s of stocks.items; track s.almacen_id) {
                    <tr>
                      <td>{{ s.almacen_nombre }}</td>
                      <td>{{ s.almacen_tipo }}</td>
                      <td class="num">{{ s.presentaciones | number:'1.0-2' }}</td>
                      <td class="num">{{ s.cantidad_total | number:'1.0-2' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
      </section>
    }
  </div>
  `,
  styles: [PROCESO_STYLES],
})
export class ReportesRolesComponent implements OnInit {
  private svc = inject(InsumosService);
  private auth = inject(AuthService);

  readonly puedeVerStock = () => this.auth.tienePermiso('stock_ver');
  readonly puedeVerTurno = () => this.auth.tienePermiso('reporte_movimientos_turno');
  readonly puedeVerServicioPropio = () => this.auth.tieneRol([ROLES.JEFE_SERVICIO]);
  readonly puedeVerServicios = () => this.auth.tienePermiso('reportes_movimientos_servicios');
  readonly puedeVerStocks = () => this.auth.tienePermiso('reportes_stocks');

  turno: ReporteMovimientosTurno | null = null;
  servicioPropio: ReporteServicio | null = null;
  servicios: ReporteMovimientosServicios | null = null;
  stocks: ReporteStocks | null = null;
  error = '';

  ngOnInit(): void {
    if (this.puedeVerTurno()) this.cargarTurno();
    if (this.puedeVerServicioPropio()) this.cargarServicioPropio();
    if (this.puedeVerServicios()) this.cargarServicios();
    if (this.puedeVerStocks()) this.cargarStocks();
  }

  cargarTurno(): void {
    this.svc.reporteMovimientosTurno().subscribe({
      next: (r) => (this.turno = r),
      error: (err) => (this.error = err?.error?.detail || 'No se pudo cargar el reporte del turno.'),
    });
  }

  cargarServicioPropio(): void {
    this.svc.reporteServicio().subscribe({
      next: (r) => (this.servicioPropio = r),
      error: (err) => (this.error = err?.error?.detail || 'No se pudo cargar el reporte de servicio.'),
    });
  }

  cargarServicios(): void {
    this.svc.reporteMovimientosServicios().subscribe({
      next: (r) => (this.servicios = r),
      error: (err) => (this.error = err?.error?.detail || 'No se pudo cargar el reporte de servicios.'),
    });
  }

  cargarStocks(): void {
    this.svc.reporteStocks().subscribe({
      next: (r) => (this.stocks = r),
      error: (err) => (this.error = err?.error?.detail || 'No se pudo cargar el reporte de stocks.'),
    });
  }
}
