import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InsumosService } from '../../insumos/insumos.service';
import { AuthService } from '../../service/auth.service';
import { PacientePickerComponent } from '../../shared/components/paciente-picker/paciente-picker.component';
import { PROCESO_STYLES } from '../../insumos/proceso-styles';
import { PacienteResumen } from '../../interface/interfaces';
import {
  Almacen,
  AlmacenListResponse,
  AsignacionInsumo,
  AsignacionInsumoCreate,
  AsignacionInsumoListResponse,
  Lote,
  LoteListResponse,
} from '../../insumos/insumos.model';

interface LineaAsignacion {
  lote: Lote;
  cantidad: number;
}

/** Asignación de insumos por expediente a paciente (hospitalización, emergencia, coex). */
@Component({
  selector: 'app-asignaciones-insumo',
  standalone: true,
  imports: [CommonModule, FormsModule, PacientePickerComponent],
  template: `
  <div class="page">
    <header class="page-head">
      <div>
        <p class="eyebrow">Enfermería · Asignación por expediente</p>
        <h2>Insumos asignados a paciente</h2>
        <p class="muted">
          Registra la asignación de insumos de farmacia o productos afines al expediente del
          paciente en hospitalización, emergencia o coex; actualiza el kardex.
        </p>
      </div>
    </header>

    @if (puedeCrear()) {
      <section class="theme-card form-card" aria-label="Nueva asignación">
        <h3 class="section-title">Nueva asignación</h3>

        <div class="field">
          <span class="theme-label">Paciente</span>
          <app-paciente-picker [(paciente)]="paciente" />
        </div>

        <div class="fila">
          <label class="field">
            <span class="theme-label">Número de expediente</span>
            <input class="theme-input" [(ngModel)]="expediente" name="expediente" maxlength="50" placeholder="Ej. EXP-2026-001" />
          </label>
          <label class="field">
            <span class="theme-label">Tipo de servicio</span>
            <select class="theme-input" [(ngModel)]="tipoServicio" name="tipo-servicio">
              <option value="hospitalizacion">Hospitalización</option>
              <option value="emergencia">Emergencia</option>
              <option value="coex">COEX</option>
            </select>
          </label>
          <label class="field">
            <span class="theme-label">Almacén de origen</span>
            <select class="theme-input" [(ngModel)]="almacenOrigenId" name="almacen" (ngModelChange)="cargarLotes()">
              <option [ngValue]="null">Selecciona el almacén</option>
              @for (a of almacenes; track a.id) {
                <option [ngValue]="a.id">{{ a.codigo }} — {{ a.nombre }}</option>
              }
            </select>
          </label>
        </div>

        <div class="fila">
          <label class="field">
            <span class="theme-label">Lote disponible</span>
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
          <ul class="lineas" aria-label="Insumos a asignar">
            @for (l of lineas; track l.lote.id; let i = $index) {
              <li class="linea">
                <div class="linea-info">
                  <p class="linea-title">{{ l.lote.insumo_nombre || l.lote.presentacion_nombre || 'Insumo' }}</p>
                  <p class="linea-sub">
                    {{ l.lote.presentacion_nombre || 'Presentación' }} · Lote {{ l.lote.numero_lote || '—' }}
                  </p>
                </div>
                <label class="linea-campo">
                  <span class="theme-label">Cantidad</span>
                  <input class="theme-input" type="number" min="0.01" step="0.01" [(ngModel)]="l.cantidad" [name]="'asi-' + i" />
                </label>
                <button type="button" class="theme-btn theme-btn--ghost" (click)="quitarLinea(i)">Quitar</button>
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
          [disabled]="guardando || !puedeGuardar()"
        >
          {{ guardando ? 'Registrando…' : 'Asignar insumos' }}
        </button>
      </section>
    }

    <section class="listado" aria-label="Asignaciones registradas">
      <div class="section-head">
        <h3 class="section-title">Asignaciones registradas</h3>
        <button type="button" class="theme-btn theme-btn--ghost" (click)="cargar()">Actualizar</button>
      </div>

      @if (!items.length) { <p class="empty">Todavía no hay asignaciones de insumos a pacientes.</p> }

      @for (a of items; track a.id) {
        <article class="doc-card">
          <div class="doc-head">
            <div>
              <p class="doc-numero">{{ a.numero }}</p>
              <p class="doc-meta">
                {{ a.paciente_nombre || 'Paciente #' + a.paciente_id }}
                @if (a.expediente) { · Expediente {{ a.expediente }} }
                · {{ a.almacen_origen_nombre || 'Farmacia' }}
              </p>
            </div>
            <span class="theme-badge theme-badge--info">{{ etiquetaServicio(a.tipo_servicio) }}</span>
          </div>
          <ul class="doc-detalles">
            @for (d of a.detalles; track d.id) {
              <li>
                <span>{{ d.insumo_nombre || d.presentacion_nombre || 'Insumo' }}</span>
                <span class="num">{{ d.cantidad | number:'1.0-2' }}</span>
                <span class="detalle-sub">Lote {{ d.lote_numero || '—' }}</span>
              </li>
            }
          </ul>
          <p class="doc-meta">{{ a.created_at | date:'dd/MM/yyyy HH:mm' }}</p>
        </article>
      }
    </section>
  </div>
  `,
  styles: [PROCESO_STYLES],
})
export class AsignacionesInsumoComponent implements OnInit {
  private svc = inject(InsumosService);
  private auth = inject(AuthService);

  readonly puedeCrear = () => this.auth.tienePermiso('asignacion_insumo_paciente');

  items: AsignacionInsumo[] = [];
  almacenes: Almacen[] = [];
  lotes: Lote[] = [];
  lineas: LineaAsignacion[] = [];
  paciente: PacienteResumen | null = null;
  expediente = '';
  tipoServicio: 'hospitalizacion' | 'emergencia' | 'coex' = 'hospitalizacion';
  almacenOrigenId: number | null = null;
  loteId: number | null = null;
  cantidad = 1;
  observaciones = '';
  guardando = false;
  mensaje = '';
  error = '';

  ngOnInit(): void {
    this.cargar();
    this.svc.listarAlmacenes({ limit: 100 }).subscribe({
      next: (r: AlmacenListResponse) => {
        this.almacenes = r.items;
        const farmacia = r.items.find((a) => a.tipo === 'farmacia');
        if (farmacia) {
          this.almacenOrigenId = farmacia.id;
          this.cargarLotes();
        }
      },
      error: () => (this.error = 'No se pudieron cargar los almacenes.'),
    });
  }

  cargar(): void {
    this.svc.listarAsignacionesInsumo({ limit: 100 }).subscribe({
      next: (r: AsignacionInsumoListResponse) => (this.items = r.items),
      error: () => (this.error = 'No se pudieron cargar las asignaciones.'),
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

  puedeGuardar(): boolean {
    return (
      this.paciente != null &&
      this.almacenOrigenId != null &&
      this.lineas.length > 0 &&
      this.lineas.every((l) => Number(l.cantidad) > 0)
    );
  }

  guardar(): void {
    this.error = '';
    this.mensaje = '';
    const body: AsignacionInsumoCreate = {
      paciente_id: this.paciente?.id as number,
      expediente: this.expediente.trim(),
      tipo_servicio: this.tipoServicio,
      almacen_origen_id: this.almacenOrigenId as number,
      observaciones: this.observaciones.trim(),
      detalles: this.lineas.map((l) => ({
        lote_id: l.lote.id,
        cantidad: Number(l.cantidad),
      })),
    };
    this.guardando = true;
    this.svc.crearAsignacionInsumo(body).subscribe({
      next: (a) => {
        this.guardando = false;
        this.mensaje = `Asignación ${a.numero} registrada y kardex actualizado.`;
        this.paciente = null;
        this.expediente = '';
        this.lineas = [];
        this.observaciones = '';
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err?.error?.detail || 'No se pudo registrar la asignación.';
      },
    });
  }

  etiquetaServicio(tipo: string): string {
    const etiquetas: Record<string, string> = {
      hospitalizacion: 'Hospitalización',
      emergencia: 'Emergencia',
      coex: 'COEX',
    };
    return etiquetas[tipo] || tipo;
  }
}
