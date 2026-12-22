import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ImportacionInsumo, ImportacionInsumoDetalle } from '../insumos.model';

/**
 * Bitácora visual de importaciones CSV.
 *
 * Muestra cada importación con el log de insumos que cambiaron (creados,
 * actualizados), los códigos duplicados omitidos y los errores por fila.
 */
@Component({
  selector: 'app-importacion-log',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (!importaciones.length) {
      <p class="empty">Todavía no hay importaciones registradas.</p>
    }
    @for (imp of importaciones; track imp.id) {
      <article class="log-card">
        <div class="log-head">
          <div>
            <p class="log-title">
              {{ etiquetaTipo(imp.tipo) }} #{{ imp.id }}
              @if (imp.archivo_nombre) {
                <span class="log-file">{{ imp.archivo_nombre }}</span>
              }
            </p>
            <p class="log-meta">
              {{ imp.created_at | date:'dd/MM/yyyy HH:mm' }}
              @if (imp.documento_id) { · Documento #{{ imp.documento_id }} }
            </p>
          </div>
          <div class="log-chips">
            <span class="chip chip--ok">{{ imp.creados }} creados</span>
            <span class="chip chip--info">{{ imp.actualizados }} actualizados</span>
            <span class="chip">{{ imp.sin_cambios }} sin cambio</span>
            @if (imp.duplicados) {
              <span class="chip chip--warn">{{ imp.duplicados }} duplicados omitidos</span>
            }
            @if (imp.errores_count) {
              <span class="chip chip--err">{{ imp.errores_count }} errores</span>
            }
          </div>
        </div>

        @if (imp.detalles.length) {
          <div class="tabla-wrap">
            <table class="log-table">
              <thead>
                <tr>
                  <th scope="col">Fila</th>
                  <th scope="col">Acción</th>
                  <th scope="col">Código insumo</th>
                  <th scope="col">Código presentación</th>
                  <th scope="col">Detalle del cambio</th>
                </tr>
              </thead>
              <tbody>
                @for (d of imp.detalles; track d.id) {
                  <tr>
                    <td class="num">{{ d.fila || '—' }}</td>
                    <td>
                      <span class="badge" [ngClass]="claseAccion(d.accion)">{{ d.accion }}</span>
                    </td>
                    <td class="mono">{{ d.codigo || '—' }}</td>
                    <td class="mono">{{ d.codigo_presentacion || '—' }}</td>
                    <td>
                      <span>{{ d.mensaje || cambioResumen(d) }}</span>
                      @if (d.antes || d.despues) {
                        <span class="diff">{{ cambioResumen(d) }}</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p class="log-meta">Sin cambios en los insumos de esta importación.</p>
        }
      </article>
    }
  `,
  styles: [`
    :host { display: grid; gap: var(--theme-space-2); }
    .empty {
      margin: 0;
      padding: var(--theme-space-3);
      border: 1px dashed var(--theme-border);
      border-radius: var(--theme-radius-md);
      color: var(--theme-text-muted);
      font-size: var(--theme-font-size-sm);
      text-align: center;
    }
    .log-card {
      display: grid;
      gap: var(--theme-space-2);
      padding: var(--theme-space-3);
      border: var(--theme-border-width) solid var(--theme-border);
      border-radius: var(--theme-radius-md);
      background: var(--theme-surface);
    }
    .log-head {
      display: flex;
      flex-wrap: wrap;
      gap: var(--theme-space-2);
      align-items: start;
      justify-content: space-between;
    }
    .log-title { margin: 0; font-weight: var(--theme-font-weight-bold); }
    .log-file {
      margin-left: var(--theme-space-1);
      font-weight: normal;
      font-size: var(--theme-font-size-xs);
      color: var(--theme-text-muted);
    }
    .log-meta { margin: 0; font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); }
    .log-chips { display: flex; flex-wrap: wrap; gap: 4px; }
    .chip {
      padding: 2px 8px;
      border-radius: 999px;
      font-size: var(--theme-font-size-xs);
      background: var(--theme-surface-raised);
      color: var(--theme-text-muted);
      border: var(--theme-border-width) solid var(--theme-border);
      white-space: nowrap;
    }
    .chip--ok { color: var(--theme-success); background: var(--theme-success-dim); }
    .chip--info { color: var(--theme-primary-light); background: var(--theme-primary-dim); }
    .chip--warn { color: var(--theme-warning); background: var(--theme-warning-dim); }
    .chip--err { color: var(--theme-danger-soft); background: var(--theme-danger-dim); }
    .tabla-wrap {
      overflow-x: auto;
      border: var(--theme-border-width) solid var(--theme-border);
      border-radius: var(--theme-radius-md);
    }
    .log-table { border-collapse: collapse; width: 100%; }
    .log-table th,
    .log-table td {
      padding: var(--theme-space-2);
      border-bottom: 1px solid var(--theme-border);
      text-align: left;
      font-size: var(--theme-font-size-xs);
      vertical-align: top;
    }
    .log-table th { color: var(--theme-text-muted); white-space: nowrap; }
    .log-table tbody tr:last-child td { border-bottom: 0; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .mono { font-variant-numeric: tabular-nums; white-space: nowrap; }
    .badge {
      display: inline-block;
      padding: 1px 6px;
      border-radius: var(--theme-radius-sm);
      font-weight: var(--theme-font-weight-bold);
      text-transform: capitalize;
    }
    .badge--creado { color: var(--theme-success); background: var(--theme-success-dim); }
    .badge--actualizado { color: var(--theme-primary-light); background: var(--theme-primary-dim); }
    .badge--duplicado { color: var(--theme-warning); background: var(--theme-warning-dim); }
    .badge--error { color: var(--theme-danger-soft); background: var(--theme-danger-dim); }
    .badge--sin_cambio { color: var(--theme-text-muted); background: var(--theme-surface-raised); }
    .diff {
      display: block;
      margin-top: 2px;
      color: var(--theme-text-muted);
      overflow-wrap: anywhere;
    }
  `],
})
export class ImportacionLogComponent {
  @Input() importaciones: ImportacionInsumo[] = [];

  etiquetaTipo(tipo: string): string {
    const etiquetas: Record<string, string> = {
      catalogo: 'Catálogo',
      lista_basica: 'Lista básica',
      dictamen_tecnico: 'Dictamen técnico',
    };
    return etiquetas[tipo] || tipo;
  }

  claseAccion(accion: string): string {
    return `badge--${accion}`;
  }

  cambioResumen(d: ImportacionInsumoDetalle): string {
    if (!d.antes && !d.despues) return '';
    const claves = new Set<string>([
      ...Object.keys(d.antes || {}),
      ...Object.keys(d.despues || {}),
    ]);
    const partes: string[] = [];
    for (const k of claves) {
      if (k === 'insumo_nombre' || k === 'presentacion_nombre') continue;
      const a = d.antes?.[k];
      const b = d.despues?.[k];
      if (a === b) continue;
      partes.push(`${k}: ${this.fmt(a)} → ${this.fmt(b)}`);
    }
    return partes.join(' · ');
  }

  private fmt(v: unknown): string {
    if (v === null || v === undefined || v === '') return '—';
    return String(v);
  }
}
