import { Routes } from '@angular/router';

import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';
import { ShellComponent } from './shared/shell/shell.component';
import { NAV_ROLES } from './service/permisos';

/**
 * Rutas de Kardexa.
 *
 * El shell (navegación lateral) envuelve las pantallas operativas. Los
 * documentos imprimibles viven fuera del shell para que la vista previa use
 * todo el ancho de la página.
 *
 * Los roles de cada `roleGuard` son los mismos `NAV_ROLES` que usa el sidebar
 * para que una opción visible siempre sea accesible (y viceversa).
 * `admin` pasa siempre (`roleGuard` → `AuthService.tieneRol`).
 */
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./principal/login/login.component').then((c) => c.LoginComponent),
    title: 'Kardexa · Iniciar sesión',
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'flujo' },
      {
        path: 'flujo',
        loadComponent: () =>
          import('./principal/flujo/flujo.component').then((c) => c.FlujoComponent),
        title: 'Kardexa · Flujo del día',
      },

      // ── Insumos: catálogo, almacenes, kardex y documento del proceso ──
      {
        path: 'insumos/catalogo',
        canActivate: [roleGuard(NAV_ROLES.CATALOGO)],
        loadComponent: () =>
          import('./farmacia/catalogo/catalogo.component').then((c) => c.CatalogoComponent),
        title: 'Kardexa · Catálogo de insumos',
      },
      {
        path: 'insumos/almacenes',
        canActivate: [roleGuard(NAV_ROLES.ALMACENES)],
        loadComponent: () =>
          import('./farmacia/almacenes/almacenes.component').then((c) => c.AlmacenesComponent),
        title: 'Kardexa · Almacenes y lotes',
      },
      {
        path: 'insumos/kardex',
        canActivate: [roleGuard(NAV_ROLES.KARDEX)],
        loadComponent: () =>
          import('./farmacia/kardex/kardex.component').then((c) => c.KardexComponent),
        title: 'Kardexa · Kardex',
      },
      {
        path: 'insumos/listas-basicas',
        canActivate: [roleGuard(NAV_ROLES.LISTAS_BASICAS)],
        loadComponent: () =>
          import('./farmacia/listas-basicas/listas-basicas.component').then(
            (c) => c.ListasBasicasComponent,
          ),
        title: 'Kardexa · Lista básica',
      },
      {
        path: 'insumos/dictamenes-tecnicos',
        canActivate: [roleGuard(NAV_ROLES.DICTAMENES)],
        loadComponent: () =>
          import('./farmacia/dictamenes-tecnicos/dictamenes-tecnicos.component').then(
            (c) => c.DictamenesTecnicosComponent,
          ),
        title: 'Kardexa · Dictamen técnico',
      },
      {
        path: 'insumos/solicitudes-pedido',
        canActivate: [roleGuard(NAV_ROLES.SOLICITUDES_PEDIDO)],
        loadComponent: () =>
          import('./farmacia/solicitudes-pedido/solicitudes-pedido.component').then(
            (c) => c.SolicitudesPedidoComponent,
          ),
        title: 'Kardexa · Solicitudes de pedido y órdenes de compra',
      },
      {
        path: 'insumos/ingresos-almacen',
        canActivate: [roleGuard(NAV_ROLES.INGRESOS_ALMACEN)],
        loadComponent: () =>
          import('./farmacia/ingresos-almacen/ingresos-almacen.component').then(
            (c) => c.IngresosAlmacenComponent,
          ),
        title: 'Kardexa · Ingreso a almacén (factura)',
      },
      {
        path: 'insumos/devoluciones',
        canActivate: [roleGuard(NAV_ROLES.DEVOLUCIONES)],
        loadComponent: () =>
          import('./farmacia/devoluciones/devoluciones.component').then(
            (c) => c.DevolucionesComponent,
          ),
        title: 'Kardexa · Devoluciones',
      },

      // ── Farmacia ──
      {
        path: 'farmacia/requisiciones',
        canActivate: [roleGuard(NAV_ROLES.REQUISICIONES)],
        loadComponent: () =>
          import('./farmacia/requisiciones/requisiciones.component').then(
            (c) => c.RequisicionesComponent,
          ),
        title: 'Kardexa · Requisiciones',
      },
      {
        path: 'farmacia/despachos',
        canActivate: [roleGuard(NAV_ROLES.DESPACHOS)],
        loadComponent: () =>
          import('./farmacia/despachos/despachos.component').then(
            (c) => c.DespachosComponent,
          ),
        title: 'Kardexa · Despachos',
      },
      {
        path: 'farmacia/unidosis',
        canActivate: [roleGuard(NAV_ROLES.SOLO_ADMIN)],
        loadComponent: () =>
          import('./farmacia/unidosis/unidosis.component').then(
            (c) => c.UnidosisFarmaciaComponent,
          ),
        title: 'Kardexa · Unidosis (farmacia)',
      },
      {
        path: 'farmacia/inventario-a-ciegas',
        canActivate: [roleGuard(NAV_ROLES.INVENTARIO_CIEGAS)],
        loadComponent: () =>
          import('./farmacia/inventario-a-ciegas/inventario-a-ciegas.component').then(
            (c) => c.InventarioACiegasComponent,
          ),
        title: 'Kardexa · Inventario a ciegas',
      },
      {
        path: 'farmacia/reportes/periodo',
        canActivate: [roleGuard(NAV_ROLES.INFORME_PERIODO)],
        loadComponent: () =>
          import('./farmacia/documentos/informe-periodo/informe-periodo.component').then(
            (c) => c.InformePeriodoComponent,
          ),
        title: 'Kardexa · Informe por periodo',
      },
      {
        path: 'farmacia/reportes/roles',
        canActivate: [roleGuard(NAV_ROLES.REPORTES)],
        loadComponent: () =>
          import('./farmacia/reportes-roles/reportes-roles.component').then(
            (c) => c.ReportesRolesComponent,
          ),
        title: 'Kardexa · Reportes por rol',
      },

      // ── Enfermería ──
      {
        path: 'enfermeria/solicitar-insumos',
        canActivate: [roleGuard(NAV_ROLES.ENFERMERIA_SOLICITAR)],
        loadComponent: () =>
          import('./enfermeria/solicitar-insumos/solicitar-insumos.component').then(
            (c) => c.SolicitarInsumosComponent,
          ),
        title: 'Kardexa · Solicitar insumos',
      },
      {
        path: 'enfermeria/atenciones-insumos',
        canActivate: [roleGuard(NAV_ROLES.SOLO_ADMIN)],
        loadComponent: () =>
          import('./enfermeria/atenciones-insumos/atenciones-insumos.component').then(
            (c) => c.AtencionesInsumosComponent,
          ),
        title: 'Kardexa · Atenciones',
      },
      {
        path: 'enfermeria/unidosis',
        canActivate: [roleGuard(NAV_ROLES.SOLO_ADMIN)],
        loadComponent: () =>
          import('./enfermeria/unidosis/unidosis.component').then(
            (c) => c.UnidosisEnfermeriaComponent,
          ),
        title: 'Kardexa · Unidosis (consulta)',
      },
      {
        path: 'enfermeria/asignaciones-insumo',
        canActivate: [roleGuard(NAV_ROLES.ENFERMERIA_ASIGNACIONES)],
        loadComponent: () =>
          import('./enfermeria/asignaciones-insumo/asignaciones-insumo.component').then(
            (c) => c.AsignacionesInsumoComponent,
          ),
        title: 'Kardexa · Asignación por expediente',
      },
    ],
  },

  // ── Documentos imprimibles (pantalla completa) ──
  {
    path: 'farmacia/kardex/imprimir',
    canActivate: [authGuard, roleGuard(NAV_ROLES.KARDEX)],
    loadComponent: () =>
      import('./farmacia/documentos/kardex-impresion/kardex-impresion.component').then(
        (c) => c.KardexImpresionComponent,
      ),
    title: 'Kardexa · Kardex imprimible',
  },
  {
    path: 'farmacia/despachos/:id/imprimir',
    canActivate: [authGuard, roleGuard(NAV_ROLES.DESPACHOS)],
    loadComponent: () =>
      import('./farmacia/documentos/despacho-impresion/despacho-impresion.component').then(
        (c) => c.DespachoImpresionComponent,
      ),
    title: 'Kardexa · Despacho imprimible',
  },

  { path: '**', redirectTo: 'flujo' },
];
