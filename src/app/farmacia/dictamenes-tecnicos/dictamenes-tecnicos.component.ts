import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InsumosService } from '../../insumos/insumos.service';
import { AuthService } from '../../service/auth.service';
import { PresentacionPickerComponent } from '../../insumos/presentacion-picker/presentacion-picker.component';
import { ImportacionLogComponent } from '../../insumos/importacion-log/importacion-log.component';
import { PROCESO_STYLES } from '../../insumos/proceso-styles';
import {
  DictamenTecnico,
  DictamenTecnicoCreate,
  DictamenTecnicoListResponse,
  ImportacionInsumo,
  ImportacionInsumoListResponse,
  ListaBasicaListResponse,
  Presentacion,
} from '../../insumos/insumos.model';

interface LineaDictamen {
  presentacion: Presentacion;
  cantidad: number;
}

/** Creación, modificación y autorización del Dictamen Técnico. */
@Component({
  selector: 'app-dictamenes-tecnicos',
  standalone: true,
  imports: [CommonModule, FormsModule, PresentacionPickerComponent, ImportacionLogComponent],
  template: `
  <div class="page">
    <header class="page-head">
      <div>
        <p class="eyebrow">Insumos · Dictamen técnico</p>
        <h2>Dictamen técnico</h2>
        <p class="muted">Se apoya en la lista básica y debe ser autorizado antes de solicitar el pedido.</p>
      </div>
    </header>

    @if (puedeEditar()) {
      <section class="theme-card form-card" aria-label="Nuevo dictamen técnico">
        <h3 class="section-title">Nuevo dictamen técnico</h3>

        <label class="field">
          <span class="theme-label">Lista básica</span>
          <select class="theme-input" [(ngModel)]="listaBasicaId" name="lista">
            <option [ngValue]="null">Selecciona una lista básica (opcional)</option>
            @for (lb of listas; track lb.id) {
              <option [ngValue]="lb.id">{{ lb.numero }} · {{ lb.almacen_nombre || 'Sin almacén' }}</option>
            }
          </select>
        </label>

        <div class="field">
          <span class="theme-label">Presentación</span>
          <app-presentacion-picker [(presentacion)]="linea.presentacion" />
        </div>

        <div class="fila">
          <label class="field">
            <span class="theme-label">Cantidad</span>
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
          <ul class="lineas" aria-label="Renglones del dictamen">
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

        <label class="field">
          <span class="theme-label">Justificación</span>
          <textarea class="theme-input" rows="2" maxlength="1000" [(ngModel)]="justificacion" name="justificacion"></textarea>
        </label>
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
          {{ guardando ? 'Guardando…' : 'Guardar dictamen' }}
        </button>
      </section>

      <section class="theme-card form-card" aria-label="Importar dictamen técnico por CSV">
        <h3 class="section-title">Importar dictamen técnico por CSV</h3>
        <p class="muted">
          Columnas: CÓDIGO DE PRESENTACIÓN y CANTIDAD. Los códigos duplicados se omiten y solo
          se aplican los renglones nuevos o con cantidad distinta.
        </p>
        <div class="fila">
          <label class="field">
            <span class="theme-label">Dictamen borrador a actualizar</span>
            <select class="theme-input" [(ngModel)]="dictamenCsvId" name="dictamen-csv">
              <option [ngValue]="null">Crear nuevo dictamen</option>
              @for (dt of items; track dt.id) {
                @if (dt.estado === 'borrador') {
                  <option [ngValue]="dt.id">{{ dt.numero }} · {{ dt.lista_basica_numero || 'Sin lista' }}</option>
                }
              }
            </select>
          </label>
          <label class="field">
            <span class="theme-label">Lista básica</span>
            <select class="theme-input" [(ngModel)]="listaBasicaCsvId" name="lista-csv">
              <option [ngValue]="null">Sin lista básica</option>
              @for (lb of listas; track lb.id) {
                <option [ngValue]="lb.id">{{ lb.numero }} · {{ lb.almacen_nombre || 'Sin almacén' }}</option>
              }
            </select>
          </label>
        </div>
        <label class="field">
          <span class="theme-label">Justificación (opcional)</span>
          <input class="theme-input" [(ngModel)]="justificacionCsv" name="justificacion-csv" maxlength="1000" />
        </label>
        <label class="theme-btn theme-btn--primary file-btn" [class.file-btn--busy]="importando">
          {{ importando ? 'Importando…' : 'Seleccionar CSV e importar' }}
          <input type="file" accept=".csv" (change)="importarCsv($event)" [disabled]="importando" hidden />
        </label>
        @if (errorCsv) { <p class="alerta alerta--error" role="alert">{{ errorCsv }}</p> }
        @if (mensajeCsv) { <p class="alerta alerta--ok" role="status">{{ mensajeCsv }}</p> }
      </section>
    }

    <section class="listado" aria-label="Dictámenes técnicos">
      <div class="section-head">
        <h3 class="section-title">Dictámenes registrados</h3>
        <button type="button" class="theme-btn theme-btn--ghost" (click)="cargar()">Actualizar</button>
      </div>

      @if (!items.length) {
        <p class="empty">Todavía no hay dictámenes técnicos registrados.</p>
      }

      @for (dt of items; track dt.id) {
        <article class="doc-card">
          <div class="doc-head">
            <div>
              <p class="doc-numero">{{ dt.numero }}</p>
              <p class="doc-meta">
                {{ dt.lista_basica_numero ? 'Lista ' + dt.lista_basica_numero : 'Sin lista básica' }} ·
                {{ dt.created_at | date:'dd/MM/yyyy HH:mm' }}
              </p>
            </div>
            <span class="theme-badge" [ngClass]="claseEstado(dt.estado)">{{ dt.estado }}</span>
          </div>

          @if (dt.justificacion) { <p class="doc-meta">Justificación: {{ dt.justificacion }}</p> }

          <ul class="doc-detalles">
            @for (d of dt.detalles; track d.id) {
              <li>
                <span>{{ d.insumo_nombre || d.presentacion_nombre || 'Presentación' }}</span>
                <span class="num">{{ d.cantidad | number:'1.0-2' }}</span>
                <span class="detalle-sub">{{ d.presentacion_codigo }} · {{ d.presentacion_nombre }}</span>
              </li>
            }
          </ul>

          @if (puedeEditar() && dt.estado === 'borrador') {
            <div class="acciones">
              @if (puedeAutorizar()) {
                <button type="button" class="theme-btn theme-btn--primary" (click)="autorizar(dt)">Autorizar</button>
              }
              <button type="button" class="theme-btn theme-btn--ghost" (click)="editarJustificacion(dt)">
                Modificar justificación
              </button>
            </div>
          }
        </article>
      }
    </section>

    <section class="listado" aria-label="Bitácora de importaciones CSV">
      <div class="section-head">
        <h3 class="section-title">Bitácora de importaciones CSV</h3>
        <button type="button" class="theme-btn theme-btn--ghost" (click)="cargarImportaciones()">Actualizar</button>
      </div>
      <app-importacion-log [importaciones]="importaciones" />
    </section>
  </div>
  `,
  styles: [PROCESO_STYLES],
})
export class DictamenesTecnicosComponent implements OnInit {
  private svc = inject(InsumosService);
  private auth = inject(AuthService);

  readonly puedeEditar = () => this.auth.tienePermiso('dictamen_crear_actualizar');
  readonly puedeAutorizar = () => this.auth.tienePermiso('dictamen_autorizar');

  items: DictamenTecnico[] = [];
  listas: { id: number; numero: string; almacen_nombre?: string | null }[] = [];
  lineas: LineaDictamen[] = [];
  listaBasicaId: number | null = null;
  justificacion = '';
  observaciones = '';
  linea: { presentacion: Presentacion | null; cantidad: number } = {
    presentacion: null,
    cantidad: 1,
  };
  guardando = false;
  mensaje = '';
  error = '';

  // Importación CSV
  importaciones: ImportacionInsumo[] = [];
  dictamenCsvId: number | null = null;
  listaBasicaCsvId: number | null = null;
  justificacionCsv = '';
  importando = false;
  mensajeCsv = '';
  errorCsv = '';

  ngOnInit(): void {
    this.cargar();
    this.cargarImportaciones();
    this.svc.listarListasBasicas({ limit: 100 }).subscribe({
      next: (r: ListaBasicaListResponse) => (this.listas = r.items),
      error: () => (this.error = 'No se pudieron cargar las listas básicas.'),
    });
  }

  cargarImportaciones(): void {
    this.svc.listarImportaciones({ tipo: 'dictamen_tecnico', limit: 10 }).subscribe({
      next: (r: ImportacionInsumoListResponse) => (this.importaciones = r.items),
      error: () => (this.importaciones = []),
    });
  }

  importarCsv(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    input.value = '';
    if (!archivo || this.importando) return;
    if (!archivo.name.toLowerCase().endsWith('.csv')) {
      this.errorCsv = 'El archivo debe ser un CSV (.csv).';
      return;
    }
    this.importando = true;
    this.mensajeCsv = '';
    this.errorCsv = '';
    this.svc.importarDictamenCsv(archivo, {
      dictamen_tecnico_id: this.dictamenCsvId,
      lista_basica_id: this.listaBasicaCsvId,
      justificacion: this.justificacionCsv.trim() || undefined,
    }).subscribe({
      next: (r) => {
        this.importando = false;
        this.mensajeCsv =
          `${r.documento_numero}: ${r.creados} agregado(s), ${r.actualizados} actualizado(s), ` +
          `${r.sin_cambios} sin cambio(s), ${r.duplicados} código(s) duplicado(s) omitido(s), ` +
          `${r.errores.length} error(es).`;
        this.dictamenCsvId = null;
        this.justificacionCsv = '';
        this.cargar();
        this.cargarImportaciones();
      },
      error: (err) => {
        this.importando = false;
        this.errorCsv = err?.error?.detail || 'No se pudo importar el CSV del dictamen técnico.';
      },
    });
  }

  cargar(): void {
    this.svc.listarDictamenes({ limit: 100 }).subscribe({
      next: (r: DictamenTecnicoListResponse) => (this.items = r.items),
      error: () => (this.error = 'No se pudieron cargar los dictámenes técnicos.'),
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
    const body: DictamenTecnicoCreate = {
      lista_basica_id: this.listaBasicaId,
      justificacion: this.justificacion.trim(),
      observaciones: this.observaciones.trim(),
      detalles: this.lineas.map((l) => ({
        presentacion_id: l.presentacion.id,
        cantidad: Number(l.cantidad),
      })),
    };
    this.guardando = true;
    this.svc.crearDictamen(body).subscribe({
      next: (dt) => {
        this.guardando = false;
        this.mensaje = `Dictamen técnico ${dt.numero} guardado en borrador.`;
        this.lineas = [];
        this.justificacion = '';
        this.observaciones = '';
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err?.error?.detail || 'No se pudo guardar el dictamen técnico.';
      },
    });
  }

  autorizar(dt: DictamenTecnico): void {
    this.error = '';
    this.mensaje = '';
    this.svc.autorizarDictamen(dt.id).subscribe({
      next: () => {
        this.mensaje = `Dictamen ${dt.numero} autorizado.`;
        this.cargar();
      },
      error: (err) => (this.error = err?.error?.detail || 'No se pudo autorizar el dictamen.'),
    });
  }

  editarJustificacion(dt: DictamenTecnico): void {
    const nueva = window.prompt('Justificación del dictamen técnico', dt.justificacion || '');
    if (nueva === null) return;
    this.error = '';
    this.svc.actualizarDictamen(dt.id, { justificacion: nueva.trim() }).subscribe({
      next: () => {
        this.mensaje = `Dictamen ${dt.numero} actualizado.`;
        this.cargar();
      },
      error: (err) => (this.error = err?.error?.detail || 'No se pudo modificar el dictamen.'),
    });
  }

  claseEstado(estado: string): string {
    const clases: Record<string, string> = {
      borrador: 'theme-badge--warning',
      autorizado: 'theme-badge--success',
      anulado: 'theme-badge--danger',
    };
    return clases[estado] || 'theme-badge--primary';
  }
}
