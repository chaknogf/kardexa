import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../service/auth.service';
import { ThemeService } from '../../service/theme.service';
import { NAV_ROLES, ETIQUETAS_ROL } from '../../service/permisos';
import { IconComponent } from '../icon.component';

interface NavItem {
  label: string;
  descripcion: string;
  route: string;
  icon: string;
  roles?: readonly string[];
}

interface NavGroup {
  title: string;
  accent: string;
  items: NavItem[];
}

const NAV: NavGroup[] = [
  {
    title: 'Operación',
    accent: '#38bdf8',
    items: [
      {
        label: 'Flujo del día',
        descripcion: 'Pendientes y siguiente acción',
        route: '/flujo',
        icon: 'flujo',
      },
    ],
  },
  {
    title: 'Insumos',
    accent: '#a78bfa',
    items: [
      {
        label: 'Catálogo',
        descripcion: 'Insumos y presentaciones',
        route: '/insumos/catalogo',
        icon: 'caja',
        roles: NAV_ROLES.CATALOGO,
      },
      {
        label: 'Almacenes y lotes',
        descripcion: 'Stock, ingresos y ajustes',
        route: '/insumos/almacenes',
        icon: 'caja',
        roles: NAV_ROLES.ALMACENES,
      },
      {
        label: 'Kardex',
        descripcion: 'Movimientos de stock',
        route: '/insumos/kardex',
        icon: 'kardex',
        roles: NAV_ROLES.KARDEX,
      },
      {
        label: 'Lista básica',
        descripcion: 'Cargar y consultar la lista básica',
        route: '/insumos/listas-basicas',
        icon: 'caja',
        roles: NAV_ROLES.LISTAS_BASICAS,
      },
      {
        label: 'Dictamen técnico',
        descripcion: 'Crear, modificar y autorizar',
        route: '/insumos/dictamenes-tecnicos',
        icon: 'informe',
        roles: NAV_ROLES.DICTAMENES,
      },
      {
        label: 'Solicitud de pedido',
        descripcion: 'Pedidos y orden de compra documental',
        route: '/insumos/solicitudes-pedido',
        icon: 'flujo',
        roles: NAV_ROLES.SOLICITUDES_PEDIDO,
      },
      {
        label: 'Ingreso a almacén',
        descripcion: 'Cargar existencia real con factura',
        route: '/insumos/ingresos-almacen',
        icon: 'caja',
        roles: NAV_ROLES.INGRESOS_ALMACEN,
      },
      {
        label: 'Devoluciones',
        descripcion: 'Devolver insumos entre almacenes o servicios',
        route: '/insumos/devoluciones',
        icon: 'flujo',
        roles: NAV_ROLES.DEVOLUCIONES,
      },
    ],
  },
  {
    title: 'Farmacia',
    accent: '#34d399',
    items: [
      {
        label: 'Requisiciones',
        descripcion: 'Autorizar o crear solicitudes',
        route: '/farmacia/requisiciones',
        icon: 'farmacia',
        roles: NAV_ROLES.REQUISICIONES,
      },
      {
        label: 'Despachos',
        descripcion: 'Preparar y ejecutar salidas',
        route: '/farmacia/despachos',
        icon: 'informe',
        roles: NAV_ROLES.DESPACHOS,
      },
      {
        label: 'Unidosis',
        descripcion: 'Preparar dosis unitarias',
        route: '/farmacia/unidosis',
        icon: 'enfermeria',
        roles: NAV_ROLES.SOLO_ADMIN,
      },
      {
        label: 'Inventario a ciegas',
        descripcion: 'Conteo físico y rectificación',
        route: '/farmacia/inventario-a-ciegas',
        icon: 'check',
        roles: NAV_ROLES.INVENTARIO_CIEGAS,
      },
    ],
  },
  {
    title: 'Reportes',
    accent: '#f472b6',
    items: [
      {
        label: 'Reportes por rol',
        descripcion: 'Turno, servicios y existencias',
        route: '/farmacia/reportes/roles',
        icon: 'informe',
        roles: NAV_ROLES.REPORTES,
      },
      {
        label: 'Informe por periodo',
        descripcion: 'Despachos y kardex imprimibles',
        route: '/farmacia/reportes/periodo',
        icon: 'informe',
        roles: NAV_ROLES.INFORME_PERIODO,
      },
    ],
  },
  {
    title: 'Enfermería',
    accent: '#fbbf24',
    items: [
      {
        label: 'Solicitar insumos',
        descripcion: 'Nueva requisición para el servicio',
        route: '/enfermeria/solicitar-insumos',
        icon: 'enfermeria',
        roles: NAV_ROLES.ENFERMERIA_SOLICITAR,
      },
      {
        label: 'Atenciones',
        descripcion: 'Consumo de insumos por paciente',
        route: '/enfermeria/atenciones-insumos',
        icon: 'flujo',
        roles: NAV_ROLES.SOLO_ADMIN,
      },
      {
        label: 'Unidosis',
        descripcion: 'Consulta de dosis preparadas por farmacia',
        route: '/enfermeria/unidosis',
        icon: 'check',
        roles: NAV_ROLES.SOLO_ADMIN,
      },
      {
        label: 'Asignación por expediente',
        descripcion: 'Insumos a paciente (hosp./emerg./coex)',
        route: '/enfermeria/asignaciones-insumo',
        icon: 'enfermeria',
        roles: NAV_ROLES.ENFERMERIA_ASIGNACIONES,
      },
    ],
  },
];

/** Layout principal: navegación por áreas del flujo y sesión activa. */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  template: `
    <div class="shell">
      <aside class="sidebar" [class.is-open]="abierta()">
        <header class="side-head">
          <a class="brand" routerLink="/flujo" (click)="cerrar()">
            <span class="brand-mark"><app-icon name="kardex" [size]="22" /></span>
            <span>
              <span class="brand-name">Kardexa</span>
              <span class="brand-tag">Insumos · Farmacia · Enfermería</span>
            </span>
          </a>
          <button class="icon-btn side-close" type="button" (click)="cerrar()" aria-label="Cerrar menú">
            <app-icon name="cerrar" [size]="20" />
          </button>
        </header>

        <nav class="nav" aria-label="Navegación principal">
          @for (grupo of grupos(); track grupo.title) {
            <section class="group" [style.--accent]="grupo.accent">
              <p class="group-title">{{ grupo.title }}</p>
              @for (item of grupo.items; track item.route) {
                <a
                  class="nav-link"
                  [routerLink]="item.route"
                  routerLinkActive="is-active"
                  (click)="cerrar()"
                >
                  <span class="nav-icon"><app-icon [name]="item.icon" [size]="19" /></span>
                  <span class="nav-body">
                    <span class="nav-label">{{ item.label }}</span>
                    <span class="nav-desc">{{ item.descripcion }}</span>
                  </span>
                </a>
              }
            </section>
          }
        </nav>

        <footer class="side-foot">
          <div class="user">
            <span class="avatar">{{ inicial() }}</span>
            <span class="user-body">
              <span class="user-name">{{ auth.nombreUsuario() || auth.username() }}</span>
              <span class="user-role">{{ rolLegible() }}</span>
            </span>
          </div>
          <div class="foot-actions">
            <button type="button" class="theme-btn theme-btn--ghost" (click)="theme.toggleTheme()">
              Tema
            </button>
            <button type="button" class="theme-btn theme-btn--ghost" (click)="salir()">
              <app-icon name="salir" [size]="18" /> Salir
            </button>
          </div>
        </footer>
      </aside>

      <button
        class="overlay"
        type="button"
        [class.is-visible]="abierta()"
        (click)="cerrar()"
        aria-label="Cerrar menú"
      ></button>

      <div class="content">
        <header class="topbar">
          <button class="icon-btn" type="button" (click)="abrir()" aria-label="Abrir menú">
            <app-icon name="menu" [size]="22" />
          </button>
          <span class="topbar-brand">Kardexa</span>
          <span class="topbar-user">{{ auth.nombreUsuario() || auth.username() }}</span>
        </header>

        <main class="main">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .shell {
      display: grid;
      grid-template-columns: 264px minmax(0, 1fr);
      min-height: 100dvh;
    }
    .sidebar {
      position: sticky;
      top: 0;
      z-index: 40;
      display: flex;
      flex-direction: column;
      gap: var(--theme-space-3);
      height: 100dvh;
      padding: var(--theme-space-3);
      border-right: 1px solid var(--theme-border);
      background: color-mix(in srgb, var(--theme-sidebar) 88%, transparent);
      backdrop-filter: blur(14px);
      overflow-y: auto;
    }
    .side-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: inherit; }
    .brand-mark {
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      border-radius: 13px;
      color: var(--theme-primary-light);
      background: var(--theme-primary-dim);
      border: 1px solid var(--theme-border-strong);
    }
    .brand-name {
      display: block;
      font-family: var(--theme-font-mono);
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: -.02em;
      color: var(--theme-text);
    }
    .brand-tag {
      display: block;
      font-size: var(--theme-font-size-xs);
      color: var(--theme-text-muted);
    }
    .side-close { display: none; }
    .nav { display: grid; gap: var(--theme-space-3); }
    .group { display: grid; gap: 3px; --accent: var(--theme-primary); }
    .group-title {
      margin: 0 0 2px;
      padding-inline: 10px;
      font-size: var(--theme-font-size-xs);
      font-weight: 700;
      letter-spacing: .14em;
      text-transform: uppercase;
      color: var(--accent);
    }
    .nav-link {
      display: flex;
      gap: 10px;
      align-items: center;
      padding: 8px 10px;
      border: 1px solid transparent;
      border-radius: var(--theme-radius-md);
      color: var(--theme-text-muted);
      text-decoration: none;
      transition: var(--theme-transition-fast);
    }
    .nav-link:hover {
      color: var(--theme-text);
      background: color-mix(in srgb, var(--accent) 8%, transparent);
      border-color: color-mix(in srgb, var(--accent) 22%, transparent);
    }
    .nav-link.is-active {
      color: var(--theme-text);
      background: color-mix(in srgb, var(--accent) 15%, transparent);
      border-color: color-mix(in srgb, var(--accent) 45%, transparent);
      box-shadow: 0 0 18px color-mix(in srgb, var(--accent) 10%, transparent);
    }
    .nav-icon {
      display: grid;
      place-items: center;
      flex-shrink: 0;
      width: 34px;
      height: 34px;
      border-radius: var(--theme-radius-sm);
      color: var(--accent);
      background: color-mix(in srgb, var(--accent) 12%, transparent);
    }
    .nav-body { display: grid; min-width: 0; }
    .nav-label { font-size: var(--theme-font-size-sm); font-weight: 600; }
    .nav-desc { font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); }
    .side-foot { margin-top: auto; display: grid; gap: var(--theme-space-2); }
    .user {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px;
      border: 1px solid var(--theme-border);
      border-radius: var(--theme-radius-md);
      background: var(--theme-surface-raised);
    }
    .avatar {
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      flex-shrink: 0;
      border-radius: 999px;
      background: var(--theme-primary-dim);
      color: var(--theme-primary-light);
      font-weight: 700;
      text-transform: uppercase;
    }
    .user-body { display: grid; min-width: 0; }
    .user-name { font-size: var(--theme-font-size-sm); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .user-role { font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); }
    .foot-actions { display: flex; gap: 6px; }
    .foot-actions .theme-btn { flex: 1; min-height: 38px; font-size: var(--theme-font-size-xs); }
    .content { min-width: 0; display: flex; flex-direction: column; min-height: 100dvh; }
    .topbar {
      display: none;
      align-items: center;
      gap: 10px;
      padding: 10px var(--theme-space-3);
      border-bottom: 1px solid var(--theme-border);
      background: color-mix(in srgb, var(--theme-surface) 88%, transparent);
      backdrop-filter: blur(10px);
      position: sticky;
      top: 0;
      z-index: 20;
    }
    .topbar-brand { font-family: var(--theme-font-mono); font-weight: 700; color: var(--theme-text); }
    .topbar-user { margin-left: auto; font-size: var(--theme-font-size-sm); color: var(--theme-text-muted); }
    .icon-btn {
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border: 1px solid var(--theme-border);
      border-radius: var(--theme-radius-md);
      background: var(--theme-surface);
      color: var(--theme-text);
      cursor: pointer;
    }
    .main { flex: 1; min-width: 0; }
    .overlay {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 35;
      border: 0;
      background: rgba(0, 0, 0, .55);
    }
    @media (max-width: 980px) {
      .shell { grid-template-columns: 1fr; }
      .sidebar {
        position: fixed;
        left: 0;
        top: 0;
        width: min(300px, 86vw);
        transform: translateX(-105%);
        transition: transform .22s ease;
        background: var(--theme-surface);
        box-shadow: var(--theme-shadow-lg);
      }
      .sidebar.is-open { transform: translateX(0); }
      .side-close { display: grid; }
      .topbar { display: flex; }
      .overlay.is-visible { display: block; }
    }
  `],
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);

  readonly abierta = signal(false);

  readonly grupos = computed<NavGroup[]>(() =>
    NAV.map((grupo) => ({
      ...grupo,
      items: grupo.items.filter((item) => !item.roles || this.auth.tieneRol(item.roles)),
    })).filter((grupo) => grupo.items.length > 0),
  );

  readonly inicial = computed(() => {
    const nombre = this.auth.nombreUsuario() || this.auth.username() || 'K';
    return nombre.trim().charAt(0) || 'K';
  });

  readonly rolLegible = computed(() => {
    const rol = this.auth.role() ?? '';
    return ETIQUETAS_ROL[rol] ?? rol;
  });

  abrir(): void {
    this.abierta.set(true);
  }

  cerrar(): void {
    this.abierta.set(false);
  }

  salir(): void {
    this.auth.logOut();
  }
}
