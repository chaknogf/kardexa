/**
 * Matriz de roles y permisos del proceso de insumos.
 *
 * Espejo del backend (`back_sys/modules/insumos/permisos.py`) para que la UI
 * oculte u ofrezca solo acciones autorizadas. La autoridad es siempre el
 * backend: este archivo evita enlaces y formularios inútiles, no sustituye
 * las validaciones del servidor.
 */

export const ROLES = {
  ADMIN: 'admin',
  JEFE_FARMACIA: 'jefe_farmacia',
  AUXILIAR_FARMACIA: 'auxiliar_farmacia',
  ESTADISTICA_FARMACIA: 'estadistica_farmacia',
  BODEGA: 'bodega',
  JEFE_SERVICIO: 'jefe_servicio',
  SUBDIRECTOR_ENFERMERIA: 'subdirector_enfermeria',
} as const;

export const FARMACIA = [
  ROLES.JEFE_FARMACIA,
  ROLES.AUXILIAR_FARMACIA,
  ROLES.ESTADISTICA_FARMACIA,
] as const;

export const FARMACIA_OPERATIVA = [
  ROLES.JEFE_FARMACIA,
  ROLES.AUXILIAR_FARMACIA,
] as const;

export const BODEGA = [ROLES.BODEGA] as const;

export const ENFERMERIA = [ROLES.JEFE_SERVICIO] as const;

export const SUB_ENFERMERIA = [ROLES.SUBDIRECTOR_ENFERMERIA] as const;

export const TODOS_LOS_ROLES_PROCESO = [
  ...FARMACIA,
  ...BODEGA,
  ...ENFERMERIA,
  ...SUB_ENFERMERIA,
] as const;

/**
 * Roles que ven cada opción del sidebar y pueden abrir su ruta.
 *
 * Es la fuente única para `shell.component.ts`, `app.routes.ts` y
 * `flujo.component.ts`. `admin` siempre pasa (ver `AuthService.tieneRol`).
 * Un arreglo vacío deja la opción disponible solo para `admin`.
 */
export const NAV_ROLES = {
  FLUJO: TODOS_LOS_ROLES_PROCESO,
  CATALOGO: [ROLES.JEFE_FARMACIA],
  ALMACENES: [
    ROLES.JEFE_FARMACIA,
    ROLES.ESTADISTICA_FARMACIA,
    ROLES.BODEGA,
    ROLES.JEFE_SERVICIO,
  ],
  KARDEX: [ROLES.JEFE_FARMACIA, ROLES.ESTADISTICA_FARMACIA, ROLES.BODEGA],
  LISTAS_BASICAS: [ROLES.JEFE_FARMACIA, ROLES.BODEGA],
  DICTAMENES: [ROLES.JEFE_FARMACIA, ROLES.BODEGA],
  SOLICITUDES_PEDIDO: [ROLES.BODEGA, ROLES.ESTADISTICA_FARMACIA],
  INGRESOS_ALMACEN: [ROLES.BODEGA],
  DEVOLUCIONES: [
    ROLES.JEFE_FARMACIA,
    ROLES.AUXILIAR_FARMACIA,
    ROLES.BODEGA,
    ROLES.JEFE_SERVICIO,
  ],
  REQUISICIONES: [ROLES.JEFE_FARMACIA, ROLES.ESTADISTICA_FARMACIA],
  DESPACHOS: [ROLES.AUXILIAR_FARMACIA, ROLES.BODEGA],
  INVENTARIO_CIEGAS: [ROLES.AUXILIAR_FARMACIA, ROLES.ESTADISTICA_FARMACIA],
  REPORTES: TODOS_LOS_ROLES_PROCESO,
  INFORME_PERIODO: [ROLES.JEFE_FARMACIA, ROLES.ESTADISTICA_FARMACIA, ROLES.BODEGA],
  // Módulos heredados (unidosis / atenciones): sin rol del proceso asignado.
  SOLO_ADMIN: [] as const,
  ENFERMERIA_SOLICITAR: [ROLES.JEFE_SERVICIO],
  ENFERMERIA_ASIGNACIONES: [ROLES.JEFE_SERVICIO],
} as const satisfies Record<string, readonly string[]>;

export const ETIQUETAS_ROL: Record<string, string> = {
  admin: 'Administrador',
  jefe_farmacia: 'Jefe de farmacia',
  auxiliar_farmacia: 'Auxiliar de farmacia',
  estadistica_farmacia: 'Estadística de farmacia',
  bodega: 'Bodega',
  jefe_servicio: 'Jefe de servicio',
  subdirector_enfermeria: 'Subdirector de enfermería',
  paramedic: 'Enfermería',
  editor: 'Editor',
  regular: 'Usuario',
  read_only: 'Solo lectura',
};

const PERMISOS_POR_ROL: Record<string, readonly string[]> = {
  jefe_farmacia: [
    'catalogo_escribir', 'lista_basica_cargar', 'lista_basica_ver',
    'dictamen_crear_actualizar', 'dictamen_autorizar', 'dictamen_ver',
    'kardex_ver', 'stock_ver', 'requisicion_autorizar', 'devoluciones',
    'reportes_ver', 'reportes_stocks',
  ],
  auxiliar_farmacia: [
    'despacho_crear', 'despacho_ejecutar', 'devoluciones', 'recepcion_bodegas',
    'inventario_a_ciegas_ver', 'inventario_a_ciegas_registrar',
    'reporte_movimientos_turno',
  ],
  estadistica_farmacia: [
    'solicitud_pedido_crear', 'solicitud_pedido_con_requisicion', 'requisicion_crear',
    'orden_compra_ver', 'kardex_ver', 'stock_ver',
    'inventario_a_ciegas_ver', 'inventario_a_ciegas_rectificar',
    'reportes_ver', 'reportes_stocks',
  ],
  bodega: [
    'lista_basica_ver', 'dictamen_ver', 'solicitud_pedido_crear', 'orden_compra_ver',
    'ingreso_almacen', 'kardex_ver', 'stock_ver',
    'despacho_crear', 'despacho_ejecutar', 'despacho_anular', 'devoluciones',
    'reportes_ver', 'reportes_stocks',
  ],
  jefe_servicio: [
    'requisicion_crear', 'asignacion_insumo_ver', 'asignacion_insumo_paciente',
    'devoluciones', 'stock_ver', 'reportes_ver',
  ],
  subdirector_enfermeria: [
    'reportes_movimientos_servicios', 'reportes_stocks',
  ],
};

/** `admin` tiene todos los permisos; el resto consulta la matriz. */
export function tienePermiso(role: string | null | undefined, permiso: string): boolean {
  if (role === ROLES.ADMIN) return true;
  return (PERMISOS_POR_ROL[role ?? ''] ?? []).includes(permiso);
}
