import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../service/auth.service';
import { FlujoService, FlujoResumen } from '../../service/flujo.service';
import { ETIQUETAS_ROL, ROLES } from '../../service/permisos';
import { IconComponent } from '../../shared/icon.component';

interface Paso {
  numero: string;
  titulo: string;
  detalle: string;
  valor: number;
  ruta: string;
  accent: string;
}

interface Accion {
  label: string;
  detalle: string;
  ruta: string;
  icon: string;
  roles?: readonly string[];
}

const ACCIONES: Accion[] = [
  {
    label: 'Lista básica',
    detalle: 'Cargar y actualizar insumos básicos',
    ruta: '/insumos/listas-basicas',
    icon: 'caja',
    roles: [ROLES.JEFE_FARMACIA],
  },
  {
    label: 'Dictamen técnico',
    detalle: 'Crear, modificar y autorizar',
    ruta: '/insumos/dictamenes-tecnicos',
    icon: 'informe',
    roles: [ROLES.JEFE_FARMACIA],
  },
  {
    label: 'Solicitud de pedido',
    detalle: 'Genera orden de compra documental',
    ruta: '/insumos/solicitudes-pedido',
    icon: 'flujo',
    roles: [ROLES.BODEGA, ROLES.ESTADISTICA_FARMACIA],
  },
  {
    label: 'Ingreso a almacén',
    detalle: 'Cargar existencia real con factura',
    ruta: '/insumos/ingresos-almacen',
    icon: 'caja',
    roles: [ROLES.BODEGA],
  },
  {
    label: 'Devoluciones',
    detalle: 'Devolver insumos entre almacenes o servicios',
    ruta: '/insumos/devoluciones',
    icon: 'flujo',
    roles: [ROLES.JEFE_FARMACIA, ROLES.AUXILIAR_FARMACIA, ROLES.BODEGA, ROLES.JEFE_SERVICIO],
  },
  {
    label: 'Inventario a ciegas',
    detalle: 'Conteo físico sin ver el stock del sistema',
    ruta: '/farmacia/inventario-a-ciegas',
    icon: 'check',
    roles: [ROLES.AUXILIAR_FARMACIA, ROLES.ESTADISTICA_FARMACIA],
  },
  {
    label: 'Aprobar requisiciones',
    detalle: 'Bandeja de solicitudes de los servicios',
    ruta: '/farmacia/requisiciones',
    icon: 'farmacia',
    roles: [ROLES.JEFE_FARMACIA],
  },
  {
    label: 'Ejecutar despachos',
    detalle: 'Salidas de almacén y traslados',
    ruta: '/farmacia/despachos',
    icon: 'informe',
    roles: [ROLES.AUXILIAR_FARMACIA, ROLES.BODEGA],
  },
  {
    label: 'Revisar stock y kardex',
    detalle: 'Lotes, vencimientos y movimientos',
    ruta: '/insumos/almacenes',
    icon: 'caja',
    roles: [ROLES.JEFE_FARMACIA, ROLES.ESTADISTICA_FARMACIA, ROLES.BODEGA],
  },
  {
    label: 'Asignar a paciente',
    detalle: 'Por expediente en hospitalización, emergencia o coex',
    ruta: '/enfermeria/asignaciones-insumo',
    icon: 'enfermeria',
    roles: [ROLES.JEFE_SERVICIO],
  },
  {
    label: 'Stock de servicio',
    detalle: 'Existencias disponibles para tu servicio',
    ruta: '/insumos/almacenes',
    icon: 'caja',
    roles: [ROLES.JEFE_SERVICIO],
  },
  {
    label: 'Solicitar insumos',
    detalle: 'Abre una requisición para el servicio',
    ruta: '/enfermeria/solicitar-insumos',
    icon: 'enfermeria',
    roles: [ROLES.JEFE_SERVICIO],
  },
  {
    label: 'Reportes por rol',
    detalle: 'Turno, servicios y existencias',
    ruta: '/farmacia/reportes/roles',
    icon: 'informe',
    roles: [
      ROLES.JEFE_FARMACIA,
      ROLES.AUXILIAR_FARMACIA,
      ROLES.ESTADISTICA_FARMACIA,
      ROLES.BODEGA,
      ROLES.JEFE_SERVICIO,
      ROLES.SUBDIRECTOR_ENFERMERIA,
    ],
  },
];

/** Tablero del flujo: estado de cada bandeja y la siguiente acción por rol. */
@Component({
  selector: 'app-flujo',
  standalone: true,
  imports: [CommonModule, RouterLink, IconComponent],
  template: `
    <div class="page">
      <header class="head">
        <div>
          <p class="eyebrow">Flujo operativo · {{ hoy() }}</p>
          <h1>Hola, {{ nombreCorto() }}</h1>
          <p class="lead">
            Esta es la línea de trabajo de insumos, farmacia y enfermería.
            Cada etapa se actualiza al consultar el backend.
          </p>
        </div>
        <button type="button" class="theme-btn" (click)="cargar()" [disabled]="cargando()">
          <app-icon name="recargar" [size]="17" />
          {{ cargando() ? 'Actualizando…' : 'Actualizar' }}
        </button>
      </header>

      @if (error()) {
        <p class="alerta" role="alert">{{ error() }}</p>
      }

      <section class="pipeline" aria-label="Etapas del flujo">
        @for (paso of pasos(); track paso.numero; let ultimo = $last) {
          <a class="paso" [routerLink]="paso.ruta" [style.--paso-accent]="paso.accent">
            <span class="paso-top">
              <span class="paso-num">{{ paso.numero }}</span>
              <span class="paso-valor">{{ paso.valor }}</span>
            </span>
            <span class="paso-titulo">{{ paso.titulo }}</span>
            <span class="paso-detalle">{{ paso.detalle }}</span>
            <span class="paso-cta">Abrir bandeja →</span>
          </a>
          @if (!ultimo) {
            <span class="paso-conector" aria-hidden="true">→</span>
          }
        }
      </section>

      <div class="grid">
        <section class="theme-card acciones" aria-label="Siguiente acción">
          <div class="card-head">
            <div>
              <p class="eyebrow">Tu rol: {{ rolLegible() }}</p>
              <h2>¿Qué sigue?</h2>
            </div>
          </div>
          <div class="acciones-grid">
            @for (accion of acciones(); track accion.ruta) {
              <a class="accion" [routerLink]="accion.ruta">
                <span class="accion-icon"><app-icon [name]="accion.icon" [size]="20" /></span>
                <span class="accion-body">
                  <span class="accion-label">{{ accion.label }}</span>
                  <span class="accion-detalle">{{ accion.detalle }}</span>
                </span>
                <span class="accion-go">→</span>
              </a>
            } @empty {
              <p class="empty">
                Tu rol no tiene acciones operativas asignadas. Puedes consultar el flujo.
              </p>
            }
          </div>
        </section>

        <section class="theme-card alertas" aria-label="Pendientes">
          <div class="card-head">
            <div>
              <p class="eyebrow">Atención</p>
              <h2>Pendientes del flujo</h2>
            </div>
          </div>

          @if (totalPendientes() === 0) {
            <p class="ok">
              <app-icon name="check" [size]="18" />
              Sin pendientes: todas las bandejas están al día.
            </p>
          } @else {
            <ul class="alertas-lista">
              @if (puedeAutorizarRequisiciones() && resumen().requisicionesPendientes > 0) {
                <li>
                  <app-icon name="alerta" [size]="18" />
                  <span>
                    <strong>{{ resumen().requisicionesPendientes }}</strong>
                    requisición(es) esperando aprobación.
                  </span>
                  <a routerLink="/farmacia/requisiciones">Revisar</a>
                </li>
              }
              @if (puedeEjecutarDespachos() && resumen().despachosBorrador > 0) {
                <li>
                  <app-icon name="alerta" [size]="18" />
                  <span>
                    <strong>{{ resumen().despachosBorrador }}</strong>
                    despacho(s) en borrador sin ejecutar.
                  </span>
                  <a routerLink="/farmacia/despachos">Ejecutar</a>
                </li>
              }
              @if (tieneRol([ROLES.JEFE_SERVICIO]) && resumen().atencionesAbiertas > 0) {
                <li>
                  <app-icon name="check" [size]="18" />
                  <span>
                    <strong>{{ resumen().atencionesAbiertas }}</strong>
                    atención(es) abierta(s) con consumo en curso.
                  </span>
                  <a routerLink="/enfermeria/asignaciones-insumo">Ver asignaciones</a>
                </li>
              }
            </ul>
          }
        </section>
      </div>

      <section class="theme-card como" aria-label="Cómo funciona">
        <div class="card-head">
          <div>
            <p class="eyebrow">Referencia</p>
            <h2>Cómo se mueve una solicitud</h2>
          </div>
        </div>
        <ol class="como-lista">
          <li><span>1</span> Catálogo de insumos → jefe de farmacia carga la lista básica y emite el dictamen técnico.</li>
          <li><span>2</span> La solicitud de pedido crea una orden de compra que se respalda por documento y registra cantidades (sin mover stock).</li>
          <li><span>3</span> El ingreso a almacén carga la cantidad real de existencia con factura y abre el kardex de bodega.</li>
          <li><span>4</span> Las entradas y salidas se gestionan por requisiciones y despachos; el auxiliar cuenta a ciegas y estadística rectifica.</li>
          <li><span>5</span> Farmacia y productos afines despachan; enfermería asigna insumos por expediente a paciente en hospitalización, emergencia o coex y actualiza el kardex.</li>
        </ol>
      </section>
    </div>
  `,
  styles: [`
    .page {
      display: grid;
      gap: var(--theme-space-4);
      padding: var(--theme-space-4);
      max-width: 76rem;
      margin-inline: auto;
    }
    .head { display: flex; align-items: start; justify-content: space-between; gap: var(--theme-space-3); flex-wrap: wrap; }
    .eyebrow {
      margin: 0 0 4px;
      font-size: var(--theme-font-size-xs);
      font-weight: 700;
      letter-spacing: .12em;
      text-transform: uppercase;
      color: var(--theme-primary-light);
    }
    .head h1 {
      margin: 0;
      font-family: var(--theme-font-mono);
      font-size: clamp(1.6rem, 3.5vw, 2.3rem);
      letter-spacing: -.03em;
      color: var(--theme-text);
    }
    .lead {
      margin: var(--theme-space-1) 0 0;
      max-width: 48rem;
      color: var(--theme-text-muted);
      font-size: var(--theme-font-size-sm);
      line-height: 1.5;
    }
    .alerta {
      margin: 0;
      padding: var(--theme-space-2);
      border-radius: var(--theme-radius-md);
      color: var(--theme-warning-soft);
      background: var(--theme-warning-dim);
      font-size: var(--theme-font-size-sm);
    }
    .pipeline {
      display: flex;
      align-items: stretch;
      gap: 6px;
      overflow-x: auto;
      padding-bottom: 4px;
    }
    .paso {
      --paso-accent: var(--theme-primary);
      flex: 1 1 170px;
      min-width: 168px;
      display: grid;
      gap: 4px;
      padding: var(--theme-space-3);
      border: 1px solid var(--theme-border);
      border-top: 3px solid var(--paso-accent);
      border-radius: var(--theme-radius-md);
      background: var(--theme-surface);
      color: var(--theme-text);
      text-decoration: none;
      transition: var(--theme-transition-fast);
    }
    .paso:hover {
      border-color: color-mix(in srgb, var(--paso-accent) 55%, var(--theme-border));
      transform: translateY(-2px);
      box-shadow: var(--theme-shadow-md);
    }
    .paso-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .paso-num {
      font-family: var(--theme-font-mono);
      font-size: var(--theme-font-size-xs);
      color: var(--paso-accent);
      letter-spacing: .08em;
    }
    .paso-valor {
      font-family: var(--theme-font-mono);
      font-size: 1.8rem;
      font-weight: 700;
      line-height: 1;
      color: var(--theme-text);
      font-variant-numeric: tabular-nums;
    }
    .paso-titulo { font-size: var(--theme-font-size-sm); font-weight: 700; }
    .paso-detalle { font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); line-height: 1.4; }
    .paso-cta { margin-top: 4px; font-size: var(--theme-font-size-xs); color: var(--paso-accent); }
    .paso-conector { align-self: center; color: var(--theme-text-faint); font-size: 1.1rem; }
    .grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: var(--theme-space-3); align-items: start; }
    .acciones, .alertas, .como { padding: var(--theme-space-3); gap: var(--theme-space-2); }
    .card-head h2 { margin: 0; font-size: var(--theme-font-size-lg); color: var(--theme-text); }
    .acciones-grid { display: grid; gap: 8px; }
    .accion {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      border: 1px solid var(--theme-border);
      border-radius: var(--theme-radius-md);
      background: var(--theme-surface-raised);
      color: var(--theme-text);
      text-decoration: none;
      transition: var(--theme-transition-fast);
    }
    .accion:hover { border-color: var(--theme-primary); background: var(--theme-primary-dim); }
    .accion-icon {
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      flex-shrink: 0;
      border-radius: var(--theme-radius-sm);
      color: var(--theme-primary-light);
      background: var(--theme-primary-dim);
    }
    .accion-body { display: grid; min-width: 0; }
    .accion-label { font-size: var(--theme-font-size-sm); font-weight: 600; }
    .accion-detalle { font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); }
    .accion-go { margin-left: auto; color: var(--theme-primary-light); }
    .empty { margin: 0; padding: var(--theme-space-2); color: var(--theme-text-muted); font-size: var(--theme-font-size-sm); }
    .alertas-lista { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
    .alertas-lista li {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 9px 10px;
      border: 1px solid var(--theme-border);
      border-radius: var(--theme-radius-md);
      background: var(--theme-surface-raised);
      font-size: var(--theme-font-size-sm);
      color: var(--theme-text-muted);
    }
    .alertas-lista app-icon { color: var(--theme-warning); flex-shrink: 0; }
    .alertas-lista span { flex: 1; }
    .alertas-lista a { color: var(--theme-primary-light); font-weight: 600; text-decoration: none; white-space: nowrap; }
    .ok {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      padding: var(--theme-space-3);
      border: 1px dashed var(--theme-success);
      border-radius: var(--theme-radius-md);
      color: var(--theme-success);
      background: var(--theme-success-dim);
      font-size: var(--theme-font-size-sm);
    }
    .como-lista { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
    .como-lista li {
      display: flex;
      gap: 10px;
      align-items: baseline;
      color: var(--theme-text-muted);
      font-size: var(--theme-font-size-sm);
      line-height: 1.45;
    }
    .como-lista span {
      display: grid;
      place-items: center;
      width: 22px;
      height: 22px;
      flex-shrink: 0;
      border-radius: 999px;
      background: var(--theme-primary-dim);
      color: var(--theme-primary-light);
      font-family: var(--theme-font-mono);
      font-size: var(--theme-font-size-xs);
    }
    @media (max-width: 1024px) {
      .grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      .page { padding: var(--theme-space-3); }
      .paso-conector { display: none; }
    }
  `],
})
export class FlujoComponent {
  private readonly auth = inject(AuthService);
  private readonly flujo = inject(FlujoService);

  readonly cargando = signal(false);
  readonly error = signal('');
  readonly resumen = signal<FlujoResumen>({
    atencionesAbiertas: 0,
    requisicionesPendientes: 0,
    requisicionesAprobadas: 0,
    despachosBorrador: 0,
    unidosisPreparadas: 0,
  });

  readonly ROLES = ROLES;
  readonly tieneRol = (roles: readonly string[]) => this.auth.tieneRol(roles);
  readonly puedeAutorizarRequisiciones = () => this.auth.tienePermiso('requisicion_autorizar');
  readonly puedeEjecutarDespachos = () => this.auth.tienePermiso('despacho_ejecutar');

  readonly acciones = computed(() => ACCIONES.filter((a) => !a.roles || this.auth.tieneRol(a.roles)));

  readonly pasos = computed<Paso[]>(() => {
    const r = this.resumen();
    // Cada etapa lleva a una bandeja permitida por el roleGuard del rol activo.
    const rutaSegura = (rutas: readonly [readonly string[], string][], porDefecto: string) => {
      for (const [roles, ruta] of rutas) {
        if (this.auth.tieneRol(roles)) return ruta;
      }
      return porDefecto;
    };
    const rutaAtenciones =
      this.auth.role() === ROLES.JEFE_SERVICIO
        ? '/enfermeria/asignaciones-insumo'
        : '/farmacia/reportes/roles';
    const rutaRequisiciones = rutaSegura(
      [
        [[ROLES.JEFE_FARMACIA, ROLES.ESTADISTICA_FARMACIA], '/farmacia/requisiciones'],
        [[ROLES.AUXILIAR_FARMACIA, ROLES.BODEGA], '/farmacia/despachos'],
        [[ROLES.JEFE_SERVICIO], '/enfermeria/solicitar-insumos'],
      ],
      '/farmacia/reportes/roles',
    );
    const rutaDespachos = rutaSegura(
      [[[ROLES.AUXILIAR_FARMACIA, ROLES.BODEGA], '/farmacia/despachos']],
      '/farmacia/reportes/roles',
    );

    return [
      {
        numero: '01',
        titulo: this.auth.role() === ROLES.JEFE_SERVICIO ? 'Asignación a pacientes' : 'Atenciones abiertas',
        detalle: this.auth.role() === ROLES.JEFE_SERVICIO
          ? 'Insumos asignados por expediente'
          : 'Pacientes con consumo en curso',
        valor: r.atencionesAbiertas,
        ruta: rutaAtenciones,
        accent: '#fbbf24',
      },
      {
        numero: '02',
        titulo: 'Por aprobar',
        detalle: 'Requisiciones de los servicios',
        valor: r.requisicionesPendientes,
        ruta: rutaRequisiciones,
        accent: '#38bdf8',
      },
      {
        numero: '03',
        titulo: 'Aprobadas',
        detalle: 'Listas para preparar despacho',
        valor: r.requisicionesAprobadas,
        ruta: rutaRequisiciones,
        accent: '#34d399',
      },
      {
        numero: '04',
        titulo: 'Despachos en borrador',
        detalle: 'Pendientes de ejecutar stock',
        valor: r.despachosBorrador,
        ruta: rutaDespachos,
        accent: '#a78bfa',
      },
    ];
  });

  readonly totalPendientes = computed(() => {
    const r = this.resumen();
    const req = this.puedeAutorizarRequisiciones() ? r.requisicionesPendientes : 0;
    const desp = this.puedeEjecutarDespachos() ? r.despachosBorrador : 0;
    return req + desp;
  });

  readonly nombreCorto = computed(() => {
    const nombre = this.auth.nombreUsuario() || this.auth.username() || '';
    return nombre.split(' ')[0] || 'equipo';
  });

  readonly rolLegible = computed(() => {
    const rol = this.auth.role() ?? '';
    return ETIQUETAS_ROL[rol] ?? rol;
  });

  constructor() {
    this.cargar();
  }

  hoy(): string {
    return new Intl.DateTimeFormat('es-GT', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  }

  cargar(): void {
    if (this.cargando()) return;
    this.cargando.set(true);
    this.error.set('');
    this.flujo.cargarResumen().subscribe({
      next: (resumen) => {
        this.resumen.set(resumen);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.error.set('No se pudo cargar el estado del flujo. Verifica la conexión con el servidor.');
      },
    });
  }
}
