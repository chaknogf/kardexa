export type TipoAlmacen = 'bodega' | 'farmacia' | 'productos_afines' | 'servicio';

export interface InsumoCreate { renglon: string; codigo_insumo: string; nombre: string; caracteristicas?: string; activo?: boolean; }
export interface Insumo {
  id: number;
  renglon: string;
  codigo_insumo: string;
  nombre: string;
  caracteristicas: string;
  caracteristicas_jsonb?: Record<string, string>;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface InsumoDetalle extends Insumo {
  presentaciones: Presentacion[];
}

export interface InsumoListResponse { total: number; items: Insumo[]; }

export interface PresentacionCreate { insumo_id: number; nombre: string; cantidad_unidad?: string; codigo_presentacion: string; activo?: boolean; }
export interface Presentacion {
  id: number;
  insumo_id: number;
  nombre: string;
  cantidad_unidad: string;
  cantidad_unidad_valor?: number | null;
  unidad_medida?: string | null;
  codigo_presentacion: string;
  activo: boolean;
  /** Etiquetas del insumo padre resueltas por el backend. */
  insumo_nombre?: string | null;
  insumo_codigo?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PresentacionListResponse { total: number; items: Presentacion[]; }

export interface AlmacenCreate { codigo: string; nombre: string; tipo: TipoAlmacen; activo?: boolean; }
export interface Almacen {
  id: number;
  codigo: string;
  nombre: string;
  tipo: TipoAlmacen;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface AlmacenListResponse { total: number; items: Almacen[]; }

export interface Lote {
  id: number;
  presentacion_id: number;
  almacen_id: number;
  numero_lote: string;
  fecha_vencimiento?: string | null;
  /** `null` para roles sin permiso `stock_ver` (inventario a ciegas). */
  cantidad_actual: number | null;
  costo_unitario: number;
  activo: boolean;
  /** Etiquetas resueltas por el backend. */
  almacen_nombre?: string | null;
  presentacion_codigo?: string | null;
  presentacion_nombre?: string | null;
  cantidad_unidad?: string | null;
  insumo_nombre?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LoteListResponse { total: number; items: Lote[]; }

export interface LoteIngresoCreate {
  presentacion_id: number;
  almacen_id: number;
  numero_lote: string;
  fecha_vencimiento?: string | null;
  cantidad: number;
  costo_unitario: number;
  observacion?: string;
}

export interface LoteAjusteCreate { lote_id: number; cantidad_nueva: number; observacion?: string; }

export interface Kardex {
  id: number;
  lote_id: number;
  almacen_id: number;
  tipo_movimiento: string;
  cantidad: number;
  /** `null` para roles sin permiso `stock_ver` (inventario a ciegas). */
  saldo_resultante: number | null;
  costo_unitario: number;
  referencia_tipo?: string | null;
  referencia_id?: number | null;
  observacion: string;
  usuario_id?: number | null;
  fecha: string;
  /** Etiquetas resueltas por el backend. */
  lote_numero?: string | null;
  insumo_nombre?: string | null;
  presentacion_nombre?: string | null;
  almacen_nombre?: string | null;
}

export interface KardexListResponse { total: number; items: Kardex[]; }

export interface RequisicionDetalle {
  id: number;
  presentacion_id: number;
  cantidad_solicitada: number;
  cantidad_despachada: number;
  presentacion_codigo?: string | null;
  presentacion_nombre?: string | null;
  cantidad_unidad?: string | null;
  insumo_nombre?: string | null;
  created_at: string;
}
export interface RequisicionDetalleCreate { presentacion_id: number; cantidad_solicitada: number; }
export interface RequisicionCreate { servicio_solicitante_id: number; numero?: string; personal_solicita_id?: number; observaciones?: string; detalles: RequisicionDetalleCreate[]; }
export interface Requisicion { id: number; numero: string; servicio_solicitante_id: number; servicio_solicitante_nombre?: string | null; personal_solicita_id?: number | null; usuario_solicita_id?: number | null; estado: string; observaciones: string; usuario_aprueba_id?: number | null; fecha_aprobacion?: string | null; activo: boolean; created_at: string; updated_at: string; detalles: RequisicionDetalle[]; }
export interface RequisicionListResponse { total: number; items: Requisicion[]; }

export interface DespachoDetalle {
  id: number;
  lote_id: number;
  cantidad: number;
  costo_unitario: number;
  lote_numero?: string | null;
  presentacion_codigo?: string | null;
  presentacion_nombre?: string | null;
  insumo_nombre?: string | null;
  created_at: string;
}
export interface DespachoDetalleCreate { lote_id: number; cantidad: number; costo_unitario: number; }
export interface DespachoCreate { tipo: 'servicio' | 'paciente' | 'traslado'; almacen_origen_id: number; almacen_destino_id?: number; requisicion_id?: number; servicio_destino_id?: number; paciente_id?: number; personal_receptor_id?: number; numero?: string; observaciones?: string; detalles: DespachoDetalleCreate[]; }
export interface Despacho { id: number; numero: string; tipo: string; almacen_origen_id: number; almacen_origen_nombre?: string | null; almacen_destino_id?: number | null; almacen_destino_nombre?: string | null; requisicion_id?: number | null; servicio_destino_id?: number | null; servicio_destino_nombre?: string | null; paciente_id?: number | null; paciente_nombre?: string | null; personal_receptor_id?: number | null; usuario_despacha_id?: number | null; estado: string; fecha: string; observaciones: string; activo: boolean; created_at: string; updated_at: string; detalles: DespachoDetalle[]; }
export interface DespachoListResponse { total: number; items: Despacho[]; }

export interface AtencionInsumo { id: number; atencion_id: number; lote_id: number; despacho_id?: number | null; cantidad: number; origen: 'despacho' | 'directo'; usuario_id?: number | null; fecha: string; created_at: string; lote_numero?: string | null; presentacion_codigo?: string | null; presentacion_nombre?: string | null; cantidad_unidad?: string | null; insumo_nombre?: string | null; }
export interface AtencionInsumoCreate { lote_id: number; cantidad: number; origen: 'despacho' | 'directo'; despacho_id?: number; }
export interface Atencion { id: number; paciente_id: number; personal_atencion_id?: number | null; servicio_id?: number | null; consulta_id?: number | null; estado: string; fecha: string; observaciones: string; activo: boolean; created_at: string; updated_at: string; paciente_nombre?: string | null; servicio_nombre?: string | null; }
export interface AtencionDetalle extends Atencion { insumos_consumidos: AtencionInsumo[]; }
export interface AtencionListResponse { total: number; items: Atencion[]; }
export interface AtencionCreate { paciente_id: number; personal_atencion_id?: number; servicio_id?: number; consulta_id?: number; observaciones?: string; }

export interface UnidosisDetalle { id: number; unidosis_id: number; lote_id: number; cantidad: number; dosis: string; fecha_administracion?: string | null; created_at: string; lote_numero?: string | null; presentacion_codigo?: string | null; presentacion_nombre?: string | null; cantidad_unidad?: string | null; insumo_nombre?: string | null; }
export interface UnidosisDetalleCreate { lote_id: number; cantidad: number; dosis: string; }
export interface UnidosisCreate { paciente_id: number; almacen_origen_id: number; numero?: string; atencion_id?: number; personal_prepara_id?: number; observaciones?: string; detalles: UnidosisDetalleCreate[]; }
export interface Unidosis { id: number; numero?: string | null; paciente_id: number; atencion_id?: number | null; almacen_origen_id: number; personal_prepara_id?: number | null; usuario_prepara_id?: number | null; estado: string; fecha: string; observaciones: string; activo: boolean; created_at: string; updated_at: string; detalles: UnidosisDetalle[]; paciente_nombre?: string | null; almacen_origen_nombre?: string | null; }
export interface UnidosisListResponse { total: number; items: Unidosis[]; }

// ── Proceso completo (migración 091) ───────────────────────────────────────

export interface ListaBasicaDetalle {
  id: number;
  presentacion_id: number;
  cantidad_minima: number;
  cantidad_maxima: number | null;
  activo?: boolean | null;
  presentacion_codigo?: string | null;
  presentacion_nombre?: string | null;
  insumo_nombre?: string | null;
  created_at: string;
}
export interface ListaBasicaDetalleCreate {
  presentacion_id: number;
  cantidad_minima: number;
  cantidad_maxima?: number | null;
  activo?: boolean;
}
export interface ListaBasicaCreate {
  almacen_id?: number | null;
  estado?: 'vigente' | 'archivada';
  observaciones?: string;
  detalles: ListaBasicaDetalleCreate[];
}
export interface ListaBasicaUpdate {
  almacen_id?: number | null;
  estado?: 'vigente' | 'archivada';
  observaciones?: string;
  detalles?: ListaBasicaDetalleCreate[];
}
export interface ListaBasica {
  id: number;
  numero: string;
  almacen_id: number | null;
  almacen_nombre?: string | null;
  estado: string;
  observaciones: string;
  usuario_id?: number | null;
  detalles: ListaBasicaDetalle[];
  created_at: string;
  updated_at: string;
}
export interface ListaBasicaListResponse { total: number; items: ListaBasica[]; }

export interface DictamenTecnicoDetalle {
  id: number;
  presentacion_id: number;
  cantidad: number;
  presentacion_codigo?: string | null;
  presentacion_nombre?: string | null;
  insumo_nombre?: string | null;
  created_at: string;
}
export interface DictamenTecnicoDetalleCreate { presentacion_id: number; cantidad: number; }
export interface DictamenTecnicoCreate {
  lista_basica_id?: number | null;
  justificacion?: string;
  observaciones?: string;
  detalles: DictamenTecnicoDetalleCreate[];
}
export interface DictamenTecnicoUpdate {
  lista_basica_id?: number | null;
  justificacion?: string;
  observaciones?: string;
  detalles?: DictamenTecnicoDetalleCreate[];
}
export interface DictamenTecnico {
  id: number;
  numero: string;
  lista_basica_id: number | null;
  lista_basica_numero?: string | null;
  justificacion: string;
  observaciones: string;
  estado: string;
  usuario_crea_id?: number | null;
  usuario_autoriza_id?: number | null;
  fecha_autorizacion?: string | null;
  detalles: DictamenTecnicoDetalle[];
  created_at: string;
  updated_at: string;
}
export interface DictamenTecnicoListResponse { total: number; items: DictamenTecnico[]; }

export interface SolicitudPedidoDetalle {
  id: number;
  presentacion_id: number;
  cantidad_solicitada: number;
  presentacion_codigo?: string | null;
  presentacion_nombre?: string | null;
  insumo_nombre?: string | null;
  created_at: string;
}
export interface SolicitudPedidoDetalleCreate { presentacion_id: number; cantidad_solicitada: number; }
export interface SolicitudPedidoCreate {
  dictamen_tecnico_id?: number | null;
  requisicion_id?: number | null;
  almacen_destino_id?: number | null;
  observaciones?: string;
  detalles: SolicitudPedidoDetalleCreate[];
  crear_orden_compra: boolean;
  documento_tipo?: string;
  documento_numero?: string;
  documento_nombre?: string;
  documento_referencia?: string;
}
export interface SolicitudPedido {
  id: number;
  numero: string;
  dictamen_tecnico_id: number | null;
  requisicion_id: number | null;
  requisicion_numero?: string | null;
  almacen_destino_id: number | null;
  almacen_destino_nombre?: string | null;
  observaciones: string;
  estado: string;
  usuario_solicita_id?: number | null;
  detalles: SolicitudPedidoDetalle[];
  created_at: string;
  updated_at: string;
}
export interface SolicitudPedidoListResponse { total: number; items: SolicitudPedido[]; }

export interface OrdenCompraDetalle {
  id: number;
  presentacion_id: number;
  cantidad_ordenada: number;
  presentacion_codigo?: string | null;
  presentacion_nombre?: string | null;
  insumo_nombre?: string | null;
  created_at: string;
}
export interface OrdenCompraDetalleCreate { presentacion_id: number; cantidad_ordenada: number; }
export interface OrdenCompraCreate {
  solicitud_pedido_id: number;
  documento_tipo?: string;
  documento_numero?: string;
  documento_nombre?: string;
  documento_referencia?: string;
  observaciones?: string;
  detalles?: OrdenCompraDetalleCreate[];
}
export interface OrdenCompra {
  id: number;
  numero: string;
  solicitud_pedido_id: number;
  solicitud_pedido_numero?: string | null;
  documento_tipo: string;
  documento_numero: string;
  documento_nombre: string;
  documento_referencia: string;
  estado: string;
  observaciones: string;
  detalles: OrdenCompraDetalle[];
  created_at: string;
  updated_at: string;
}
export interface OrdenCompraListResponse { total: number; items: OrdenCompra[]; }

export interface IngresoAlmacenDetalleCreate {
  presentacion_id: number;
  numero_lote?: string;
  fecha_vencimiento?: string | null;
  cantidad_real: number;
  costo_unitario?: number;
}
export interface IngresoAlmacenDetalle extends IngresoAlmacenDetalleCreate {
  id: number;
  lote_id?: number | null;
  presentacion_codigo?: string | null;
  presentacion_nombre?: string | null;
  insumo_nombre?: string | null;
  created_at: string;
}
export interface IngresoAlmacenCreate {
  orden_compra_id?: number | null;
  almacen_id: number;
  documento_tipo?: string;
  documento_numero: string;
  documento_nombre?: string;
  documento_referencia?: string;
  observaciones?: string;
  detalles: IngresoAlmacenDetalleCreate[];
}
export interface IngresoAlmacen {
  id: number;
  numero: string;
  orden_compra_id: number | null;
  orden_compra_numero?: string | null;
  almacen_id: number;
  almacen_nombre?: string | null;
  documento_tipo: string;
  documento_numero: string;
  documento_nombre: string;
  documento_referencia: string;
  observaciones: string;
  detalles: IngresoAlmacenDetalle[];
  created_at: string;
}
export interface IngresoAlmacenListResponse { total: number; items: IngresoAlmacen[]; }

export interface InventarioACiegasDetalleCreate { lote_id: number; cantidad_contada: number; }
export interface InventarioACiegasDetalle extends InventarioACiegasDetalleCreate {
  id: number;
  diferencia?: number | null;
  lote_numero?: string | null;
  insumo_nombre?: string | null;
  presentacion_nombre?: string | null;
  created_at: string;
}
export interface InventarioACiegasCreate {
  almacen_id: number;
  observaciones?: string;
  detalles: InventarioACiegasDetalleCreate[];
}
export interface InventarioACiegas {
  id: number;
  numero: string;
  almacen_id: number;
  almacen_nombre?: string | null;
  estado: string;
  observaciones: string;
  usuario_conteo_id?: number | null;
  usuario_rectifica_id?: number | null;
  fecha_rectificacion?: string | null;
  detalles: InventarioACiegasDetalle[];
  created_at: string;
  updated_at: string;
}
export interface InventarioACiegasListResponse { total: number; items: InventarioACiegas[]; }

export interface DevolucionDetalleCreate { lote_id: number; cantidad: number; }
export interface DevolucionDetalle extends DevolucionDetalleCreate {
  id: number;
  lote_destino_id?: number | null;
  lote_numero?: string | null;
  insumo_nombre?: string | null;
  presentacion_nombre?: string | null;
  created_at: string;
}
export interface DevolucionCreate {
  almacen_origen_id?: number | null;
  almacen_destino_id: number;
  servicio_id?: number | null;
  motivo?: string;
  detalles: DevolucionDetalleCreate[];
}
export interface Devolucion {
  id: number;
  numero: string;
  almacen_origen_id: number | null;
  almacen_origen_nombre?: string | null;
  almacen_destino_id: number;
  almacen_destino_nombre?: string | null;
  servicio_id?: number | null;
  motivo: string;
  estado: string;
  detalles: DevolucionDetalle[];
  created_at: string;
}
export interface DevolucionListResponse { total: number; items: Devolucion[]; }

export interface AsignacionInsumoDetalleCreate { lote_id: number; cantidad: number; }
export interface AsignacionInsumoDetalle extends AsignacionInsumoDetalleCreate {
  id: number;
  lote_numero?: string | null;
  insumo_nombre?: string | null;
  presentacion_nombre?: string | null;
  created_at: string;
}
export interface AsignacionInsumoCreate {
  paciente_id: number;
  expediente?: string;
  tipo_servicio: 'hospitalizacion' | 'emergencia' | 'coex';
  almacen_origen_id: number;
  requisicion_id?: number | null;
  observaciones?: string;
  detalles: AsignacionInsumoDetalleCreate[];
}
export interface AsignacionInsumo {
  id: number;
  numero: string;
  paciente_id: number;
  paciente_nombre?: string | null;
  expediente: string;
  tipo_servicio: string;
  almacen_origen_id: number;
  almacen_origen_nombre?: string | null;
  requisicion_id: number | null;
  estado: string;
  observaciones: string;
  detalles: AsignacionInsumoDetalle[];
  created_at: string;
}
export interface AsignacionInsumoListResponse { total: number; items: AsignacionInsumo[]; }

export interface ReporteMovimientosTurno {
  desde: string;
  hasta: string | null;
  total_movimientos: number;
  entradas: number;
  salidas: number;
  items: Kardex[];
}
export interface ReporteMovimientosServicios {
  total_asignaciones: number;
  por_tipo_servicio: Record<string, number>;
  items: AsignacionInsumo[];
}
export interface ReporteServicio {
  total_asignaciones: number;
  total_unidades: number;
  por_tipo_servicio: Record<string, number>;
  items: AsignacionInsumo[];
}
export interface ReporteStockAlmacen {
  almacen_id: number;
  almacen_nombre: string;
  almacen_tipo: TipoAlmacen;
  cantidad_total: number;
  presentaciones: number;
}
export interface ReporteStocks { total: number; items: ReporteStockAlmacen[]; }

// ── Importaciones CSV y bitácora ───────────────────────────────────────────

export interface ImportacionInsumoDetalle {
  id: number;
  importacion_id: number;
  fila: number;
  codigo: string;
  codigo_presentacion?: string | null;
  accion: 'creado' | 'actualizado' | 'sin_cambio' | 'duplicado' | 'error' | string;
  antes?: Record<string, unknown> | null;
  despues?: Record<string, unknown> | null;
  mensaje: string;
  created_at: string;
}

export interface ImportacionInsumo {
  id: number;
  tipo: 'catalogo' | 'lista_basica' | 'dictamen_tecnico' | string;
  documento_id?: number | null;
  archivo_nombre: string;
  usuario_id?: number | null;
  filas: number;
  creados: number;
  actualizados: number;
  sin_cambios: number;
  duplicados: number;
  errores_count: number;
  created_at: string;
  detalles: ImportacionInsumoDetalle[];
}

export interface ImportacionInsumoListResponse { total: number; items: ImportacionInsumo[]; }

export interface ImportarCsvFilaError { fila: number; error: string; }

export interface ImportarCsvResultado {
  importacion_id?: number | null;
  filas: number;
  insumos_creados: number;
  insumos_actualizados: number;
  presentaciones_creadas: number;
  presentaciones_actualizadas: number;
  sin_cambios: number;
  duplicados: number;
  errores: ImportarCsvFilaError[];
  cambios: ImportacionInsumoDetalle[];
}

export interface ImportarDocumentoCsvResultado {
  importacion_id: number;
  tipo: string;
  documento_id?: number | null;
  documento_numero?: string | null;
  filas: number;
  creados: number;
  actualizados: number;
  sin_cambios: number;
  duplicados: number;
  errores: ImportarCsvFilaError[];
  cambios: ImportacionInsumoDetalle[];
}
