import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { InsumosService } from '../insumos/insumos.service';

/** Contadores de las etapas del flujo operativo. */
export interface FlujoResumen {
  atencionesAbiertas: number;
  requisicionesPendientes: number;
  requisicionesAprobadas: number;
  despachosBorrador: number;
  unidosisPreparadas: number;
}

interface ConTotal {
  total: number;
}

/**
 * Resume el estado del flujo consultando el `total` de cada bandeja.
 *
 * Son cinco GET pequeños (`limit=1`); si uno falla, el resto se conserva y
 * esa etapa queda en 0 para no bloquear el tablero.
 */
@Injectable({ providedIn: 'root' })
export class FlujoService {
  private readonly insumos = inject(InsumosService);

  cargarResumen(): Observable<FlujoResumen> {
    const seguro = <T extends ConTotal>(origen: Observable<T>) =>
      origen.pipe(catchError(() => of({ total: 0 } as T)));

    return forkJoin({
      atencionesAbiertas: seguro(this.insumos.listarAtenciones({ estado: 'abierta', limit: 1 })),
      requisicionesPendientes: seguro(this.insumos.listarRequisiciones({ estado: 'pendiente', limit: 1 })),
      requisicionesAprobadas: seguro(this.insumos.listarRequisiciones({ estado: 'aprobada', limit: 1 })),
      despachosBorrador: seguro(this.insumos.listarDespachos({ estado: 'borrador', limit: 1 })),
      unidosisPreparadas: seguro(this.insumos.listarUnidosis({ estado: 'preparada', limit: 1 })),
    }).pipe(
      map((r) => ({
        atencionesAbiertas: r.atencionesAbiertas.total,
        requisicionesPendientes: r.requisicionesPendientes.total,
        requisicionesAprobadas: r.requisicionesAprobadas.total,
        despachosBorrador: r.despachosBorrador.total,
        unidosisPreparadas: r.unidosisPreparadas.total,
      })),
    );
  }
}
