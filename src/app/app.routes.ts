import { Routes } from '@angular/router';

import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';
import { ShellComponent } from './shared/shell/shell.component';

const FARMACIA = ['jefe_farmacia', 'auxiliar_farmacia'] as const;
const ENFERMERIA = ['paramedic'] as const;

/**
 * Rutas de Kardexa.
 *
 * El shell (navegación lateral) envuelve las pantallas operativas. Los
 * documentos imprimibles viven fuera del shell para que la vista previa use
 * todo el ancho de la página.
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

      // ── Insumos ──
      {
        path: 'insumos/catalogo',
        canActivate: [roleGuard(FARMACIA)],
        loadComponent: () =>
          import('./farmacia/catalogo/catalogo.component').then((c) => c.CatalogoComponent),
        title: 'Kardexa · Catálogo de insumos',
      },
      {
        path: 'insumos/almacenes',
        canActivate: [roleGuard(FARMACIA)],
        loadComponent: () =>
          import('./farmacia/almacenes/almacenes.component').then((c) => c.AlmacenesComponent),
        title: 'Kardexa · Almacenes y lotes',
      },
      {
        path: 'insumos/kardex',
        canActivate: [roleGuard(FARMACIA)],
        loadComponent: () =>
          import('./farmacia/kardex/kardex.component').then((c) => c.KardexComponent),
        title: 'Kardexa · Kardex',
      },

      // ── Farmacia ──
      {
        path: 'farmacia/requisiciones',
        canActivate: [roleGuard(FARMACIA)],
        loadComponent: () =>
          import('./farmacia/requisiciones/requisiciones.component').then(
            (c) => c.RequisicionesComponent,
          ),
        title: 'Kardexa · Requisiciones',
      },
      {
        path: 'farmacia/despachos',
        canActivate: [roleGuard(FARMACIA)],
        loadComponent: () =>
          import('./farmacia/despachos/despachos.component').then((c) => c.DespachosComponent),
        title: 'Kardexa · Despachos',
      },
      {
        path: 'farmacia/unidosis',
        canActivate: [roleGuard(FARMACIA)],
        loadComponent: () =>
          import('./farmacia/unidosis/unidosis.component').then(
            (c) => c.UnidosisFarmaciaComponent,
          ),
        title: 'Kardexa · Unidosis (farmacia)',
      },
      {
        path: 'farmacia/reportes/periodo',
        canActivate: [roleGuard(FARMACIA)],
        loadComponent: () =>
          import('./farmacia/documentos/informe-periodo/informe-periodo.component').then(
            (c) => c.InformePeriodoComponent,
          ),
        title: 'Kardexa · Informe por periodo',
      },

      // ── Enfermería ──
      {
        path: 'enfermeria/solicitar-insumos',
        canActivate: [roleGuard(ENFERMERIA)],
        loadComponent: () =>
          import('./enfermeria/solicitar-insumos/solicitar-insumos.component').then(
            (c) => c.SolicitarInsumosComponent,
          ),
        title: 'Kardexa · Solicitar insumos',
      },
      {
        path: 'enfermeria/atenciones-insumos',
        canActivate: [roleGuard(ENFERMERIA)],
        loadComponent: () =>
          import('./enfermeria/atenciones-insumos/atenciones-insumos.component').then(
            (c) => c.AtencionesInsumosComponent,
          ),
        title: 'Kardexa · Atenciones',
      },
      {
        path: 'enfermeria/unidosis',
        canActivate: [roleGuard(ENFERMERIA)],
        loadComponent: () =>
          import('./enfermeria/unidosis/unidosis.component').then(
            (c) => c.UnidosisEnfermeriaComponent,
          ),
        title: 'Kardexa · Administrar unidosis',
      },
    ],
  },

  // ── Documentos imprimibles (pantalla completa) ──
  {
    path: 'farmacia/kardex/imprimir',
    canActivate: [authGuard, roleGuard(FARMACIA)],
    loadComponent: () =>
      import('./farmacia/documentos/kardex-impresion/kardex-impresion.component').then(
        (c) => c.KardexImpresionComponent,
      ),
    title: 'Kardexa · Kardex imprimible',
  },
  {
    path: 'farmacia/despachos/:id/imprimir',
    canActivate: [authGuard, roleGuard(FARMACIA)],
    loadComponent: () =>
      import('./farmacia/documentos/despacho-impresion/despacho-impresion.component').then(
        (c) => c.DespachoImpresionComponent,
      ),
    title: 'Kardexa · Despacho imprimible',
  },

  { path: '**', redirectTo: 'flujo' },
];
