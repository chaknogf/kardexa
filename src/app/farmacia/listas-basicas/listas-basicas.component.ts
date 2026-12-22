import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { InsumosService } from '../../insumos/insumos.service';
import { AuthService } from '../../service/auth.service';
import { PresentacionPickerComponent } from '../../insumos/presentacion-picker/presentacion-picker.component';
import { ImportacionLogComponent } from '../../insumos/importacion-log/importacion-log.component';
import { PROCESO_STYLES } from '../../insumos/proceso-styles';
import {
  Almacen,
  AlmacenListResponse,
  ImportacionInsumo,
  ImportacionInsumoListResponse,
  ListaBasica,
  ListaBasicaCreate,
  ListaBasicaListResponse,
  Presentacion,
} from '../../insumos/insumos.model';

interface LineaLista {
  presentacion: Presentacion;
  cantidad_minima: number;
  cantidad_maxima: number | null;
}

/** Carga y consulta de la Lista Básica de la farmacia. */
@Component({
  selector: 'app-listas-basicas',
  standalone: true,
  imports: [CommonModule, FormsModule, PresentacionPickerComponent, ImportacionLogComponent],
  template: `
  <div class="page">
    <header class="page-head">
      <div>
        <p class="eyebrow">Insumos · Lista básica</p>
        <h2>Lista básica</h2>
        <p class="muted">Solo el jefe de farmacia carga o actualiza los insumos básicos y sus rangos.</p>
      </div>
    </header>

    @if (puedeCargar()) {
      <section class="theme-card form-card" aria-label="Nueva lista básica">
        <h3 class="section-title">Nueva lista básica</h3>

        <label class="field">
          <span class="theme-label">Almacén</span>
          <select class="theme-input" [(ngModel)]="almacenId" name="almacen">
            <option [ngValue]="null">Selecciona el almacén (opcional)</option>
            @for (a of almacenes; track a.id) {
              <option [ngValue]="a.id">{{ a.codigo }} — {{ a.nombre }}</option>
            }
          </select>
        </label>

        <div class="field">
          <span class="theme-label">Presentación</span>
          <app-presentacion-picker [(presentacion)]="linea.presentacion" />
        </div>

        <div class="fila">
          <label class="field">
            <span class="theme-label">Cantidad mínima</span>
            <input class="theme-input" type="number" min="0" step="1" [(ngModel)]="linea.cantidad_minima" name="minima" />
          </label>
          <label class="field">
            <span class="theme-label">Cantidad máxima</span>
            <input class="theme-input" type="number" min="0" step="1" [(ngModel)]="linea.cantidad_maxima" name="maxima" />
          </label>
          <button
            type="button"
            class="theme-btn theme-btn--primary"
            (click)="agregarLinea()"
            [disabled]="!linea.presentacion || linea.cantidad_minima < 0"
          >
            Agregar
          </button>
        </div>

        @if (lineas.length) {
          <ul class="lineas" aria-label="Renglones de la lista básica">
            @for (l of lineas; track l.presentacion.id; let i = $index) {
              <li class="linea">
                <div class="linea-info">
                  <p class="linea-title">{{ l.presentacion.insumo_nombre || l.presentacion.nombre }}</p>
                  <p class="linea-sub">{{ l.presentacion.nombre }} · {{ l.presentacion.codigo_presentacion }}</p>
                </div>
                <label class="linea-campo">
                  <span class="theme-label">Mín.</span>
                  <input class="theme-input" type="number" min="0" [(ngModel)]="l.cantidad_minima" [name]="'min-' + i" />
                </label>
                <label class="linea-campo">
                  <span class="theme-label">Máx.</span>
                  <input class="theme-input" type="number" min="0" [(ngModel)]="l.cantidad_maxima" [name]="'max-' + i" />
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
          [disabled]="guardando || !lineas.length"
        >
          {{ guardando ? 'Guardando…' : 'Guardar lista básica' }}
        </button>
      </section>

      <section class="theme-card form-card" aria-label="Importar lista básica por CSV">
        <h3 class="section-title">Importar lista básica por CSV</h3>
        <p class="muted">
          Columnas: CÓDIGO DE PRESENTACIÓN, CANTIDAD MÍNIMA y CANTIDAD MÁXIMA (opcional).
          Los códigos duplicados se omiten y solo se aplican los renglones nuevos o con cambios.
        </p>
        <div class="fila">
          <label class="field">
            <span class="theme-label">Lista vigente a actualizar</span>
            <select class="theme-input" [(ngModel)]="listaCsvId" name="lista-csv">
              <option [ngValue]="null">Crear nueva lista básica</option>
              @for (lb of items; track lb.id) {
                @if (lb.estado === 'vigente') {
                  <option [ngValue]="lb.id">{{ lb.numero }} · {{ lb.almacen_nombre || 'Sin almacén' }}</option>
                }
              }
            </select>
          </label>
          <label class="field">
            <span class="theme-label">Almacén</span>
            <select class="theme-input" [(ngModel)]="almacenCsvId" name="almacen-csv">
              <option [ngValue]="null">Sin almacén</option>
              @for (a of almacenes; track a.id) {
                <option [ngValue]="a.id">{{ a.codigo }} — {{ a.nombre }}</option>
              }
            </select>
          </label>
          <label class="theme-btn theme-btn--primary file-btn" [class.file-btn--busy]="importando">
            {{ importando ? 'Importando…' : 'Seleccionar CSV e importar' }}
            <input type="file" accept=".csv" (change)="importarCsv($event)" [disabled]="importando" hidden />
          </label>
        </div>
        @if (errorCsv) { <p class="alerta alerta--error" role="alert">{{ errorCsv }}</p> }
        @if (mensajeCsv) { <p class="alerta alerta--ok" role="status">{{ mensajeCsv }}</p> }
      </section>
    }

    <section class="listado" aria-label="Listas básicas registradas">
      <div class="section-head">
        <h3 class="section-title">Listas registradas</h3>
        <button type="button" class="theme-btn theme-btn--ghost" (click)="cargar()">Actualizar</button>
      </div>

      @if (!items.length) {
        <p class="empty">Todavía no se ha cargado ninguna lista básica.</p>
      }

      @for (lb of items; track lb.id) {
        <article class="doc-card">
          <div class="doc-head">
            <div>
              <p class="doc-numero">{{ lb.numero }}</p>
              <p class="doc-meta">
                {{ lb.almacen_nombre || 'Sin almacén' }} ·
                {{ lb.created_at | date:'dd/MM/yyyy HH:mm' }}
              </p>
            </div>
            <span class="theme-badge" [ngClass]="lb.estado === 'vigente' ? 'theme-badge--success' : 'theme-badge--danger'">
              {{ lb.estado }}
            </span>
          </div>
          <ul class="doc-detalles">
            @for (d of lb.detalles; track d.id) {
              <li>
                <span>{{ d.insumo_nombre || d.presentacion_nombre || 'Presentación' }}</span>
                <span class="num">mín {{ d.cantidad_minima | number:'1.0-2' }} · máx {{ d.cantidad_maxima ?? '—' }}</span>
                <span class="detalle-sub">{{ d.presentacion_codigo }} · {{ d.presentacion_nombre }}</span>
              </li>
            }
          </ul>
          @if (lb.observaciones) { <p class="doc-obs">{{ lb.observaciones }}</p> }
          @if (puedeCargar() && lb.estado === 'vigente') {
            <div class="acciones">
              <button type="button" class="theme-btn theme-btn--ghost" (click)="archivar(lb)">Archivar</button>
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
export class ListasBasicasComponent implements OnInit {
  private svc = inject(InsumosService);
  private auth = inject(AuthService);

  readonly puedeCargar = () => this.auth.tienePermiso('lista_basica_cargar');

  items: ListaBasica[] = [];
  almacenes: Almacen[] = [];
  lineas: LineaLista[] = [];
  almacenId: number | null = null;
  observaciones = '';
  linea: { presentacion: Presentacion | null; cantidad_minima: number; cantidad_maxima: number | null } = {
    presentacion: null,
    cantidad_minima: 0,
    cantidad_maxima: null,
  };
  guardando = false;
  mensaje = '';
  error = '';

  // Importación CSV
  importaciones: ImportacionInsumo[] = [];
  listaCsvId: number | null = null;
  almacenCsvId: number | null = null;
  importando = false;
  mensajeCsv = '';
  errorCsv = '';

  ngOnInit(): void {
    this.cargar();
    this.cargarImportaciones();
    this.svc.listarAlmacenes({ limit: 100 }).subscribe({
      next: (r: AlmacenListResponse) => (this.almacenes = r.items),
      error: () => (this.error = 'No se pudieron cargar los almacenes.'),
    });
  }

  cargarImportaciones(): void {
    this.svc.listarImportaciones({ tipo: 'lista_basica', limit: 10 }).subscribe({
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
    this.svc.importarListaBasicaCsv(archivo, {
      lista_basica_id: this.listaCsvId,
      almacen_id: this.almacenCsvId,
    }).subscribe({
      next: (r) => {
        this.importando = false;
        this.mensajeCsv =
          `${r.documento_numero}: ${r.creados} agregado(s), ${r.actualizados} actualizado(s), ` +
          `${r.sin_cambios} sin cambio(s), ${r.duplicados} código(s) duplicado(s) omitido(s), ` +
          `${r.errores.length} error(es).`;
        this.listaCsvId = null;
        this.cargar();
        this.cargarImportaciones();
      },
      error: (err) => {
        this.importando = false;
        this.errorCsv = err?.error?.detail || 'No se pudo importar el CSV de la lista básica.';
      },
    });
  }

  cargar(): void {
    this.svc.listarListasBasicas({ limit: 100 }).subscribe({
      next: (r: ListaBasicaListResponse) => (this.items = r.items),
      error: () => (this.error = 'No se pudieron cargar las listas básicas.'),
    });
  }

  agregarLinea(): void {
    const presentacion = this.linea.presentacion;
    if (!presentacion) return;
    const min = Number(this.linea.cantidad_minima);
    const max = this.linea.cantidad_maxima == null ? null : Number(this.linea.cantidad_maxima);
    if (!Number.isFinite(min) || min < 0) return;
    if (max != null && (!Number.isFinite(max) || max < min)) {
      this.error = 'La cantidad máxima debe ser mayor o igual a la mínima.';
      return;
    }
    this.lineas = this.lineas.filter((l) => l.presentacion.id !== presentacion.id);
    this.lineas = [...this.lineas, { presentacion, cantidad_minima: min, cantidad_maxima: max }];
    this.linea = { presentacion: null, cantidad_minima: 0, cantidad_maxima: null };
    this.error = '';
    this.mensaje = '';
  }

  quitarLinea(index: number): void {
    this.lineas = this.lineas.filter((_, i) => i !== index);
  }

  guardar(): void {
    this.error = '';
    this.mensaje = '';
    const body: ListaBasicaCreate = {
      almacen_id: this.almacenId,
      observaciones: this.observaciones.trim(),
      detalles: this.lineas.map((l) => ({
        presentacion_id: l.presentacion.id,
        cantidad_minima: Number(l.cantidad_minima),
        cantidad_maxima: l.cantidad_maxima == null ? null : Number(l.cantidad_maxima),
      })),
    };
    this.guardando = true;
    this.svc.crearListaBasica(body).subscribe({
      next: (lb) => {
        this.guardando = false;
        this.mensaje = `Lista básica ${lb.numero} registrada.`;
        this.lineas = [];
        this.observaciones = '';
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.error = err?.error?.detail || 'No se pudo guardar la lista básica.';
      },
    });
  }

  archivar(lb: ListaBasica): void {
    this.svc.actualizarListaBasica(lb.id, { estado: 'archivada' }).subscribe({
      next: () => {
        this.mensaje = `Lista ${lb.numero} archivada.`;
        this.cargar();
      },
      error: (err) => (this.error = err?.error?.detail || 'No se pudo archivar la lista.'),
    });
  }
}
