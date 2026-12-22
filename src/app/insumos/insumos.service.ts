import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { BaseApiService } from '../service/base-api.service';
import {
  Insumo, InsumoDetalle, InsumoListResponse, InsumoCreate,
  Presentacion, PresentacionListResponse, PresentacionCreate,
  Almacen, AlmacenListResponse, AlmacenCreate,
  Lote, LoteListResponse, LoteIngresoCreate, LoteAjusteCreate,
  Kardex, KardexListResponse,
  Requisicion, RequisicionCreate, RequisicionListResponse,
  Despacho, DespachoCreate, DespachoListResponse,
  Atencion, AtencionDetalle, AtencionListResponse, AtencionCreate, AtencionInsumoCreate, AtencionInsumo,
  Unidosis, UnidosisCreate, UnidosisListResponse,
  ListaBasica, ListaBasicaCreate, ListaBasicaUpdate, ListaBasicaListResponse,
  DictamenTecnico, DictamenTecnicoCreate, DictamenTecnicoUpdate, DictamenTecnicoListResponse,
  SolicitudPedido, SolicitudPedidoCreate, SolicitudPedidoListResponse,
  OrdenCompra, OrdenCompraCreate, OrdenCompraListResponse,
  IngresoAlmacen, IngresoAlmacenCreate, IngresoAlmacenListResponse,
  InventarioACiegas, InventarioACiegasCreate, InventarioACiegasListResponse,
  Devolucion, DevolucionCreate, DevolucionListResponse,
  AsignacionInsumo, AsignacionInsumoCreate, AsignacionInsumoListResponse,
  ReporteMovimientosTurno, ReporteMovimientosServicios, ReporteServicio, ReporteStocks,
  ImportacionInsumo, ImportacionInsumoListResponse,
  ImportarCsvResultado, ImportarDocumentoCsvResultado,
} from './insumos.model';

@Injectable({ providedIn: 'root' })
export class InsumosService extends BaseApiService {
  private readonly base = `${this.baseUrl}/insumos`;

  constructor(http: HttpClient, router: Router) { super(http, router); }

  // Catálogo
  listarInsumos(params?: any): Observable<InsumoListResponse> {
    // Con barra final: evita el 307 de FastAPI (`/insumos` → `/insumos/`), que
    // al cambiar de origen pierde el Authorization y cerraba la sesión.
    return this.http.get<InsumoListResponse>(`${this.base}/`, { params: this.limpiarParametros(params || {}) });
  }
  obtenerInsumo(id: number): Observable<InsumoDetalle> { return this.http.get<InsumoDetalle>(`${this.base}/${id}`); }
  crearInsumo(body: InsumoCreate): Observable<Insumo> { return this.http.post<Insumo>(`${this.base}/`, body); }
  actualizarInsumo(id: number, body: Partial<InsumoCreate>): Observable<Insumo> { return this.http.put<Insumo>(`${this.base}/${id}`, body); }
  eliminarInsumo(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/${id}`); }
  contarCatalogo(): Observable<{ total: number }> { return this.http.get<{ total: number }>(`${this.base}/contar`); }
  importarCsv(file: File): Observable<ImportarCsvResultado> {
    const fd = new FormData(); fd.append('file', file);
    return this.http.post<ImportarCsvResultado>(`${this.base}/importar-csv`, fd);
  }
  listarPresentaciones(params?: any): Observable<PresentacionListResponse> {
    return this.http.get<PresentacionListResponse>(`${this.base}/presentaciones`, { params: this.limpiarParametros(params || {}) });
  }
  crearPresentacion(body: PresentacionCreate): Observable<Presentacion> { return this.http.post<Presentacion>(`${this.base}/presentaciones`, body); }
  obtenerPresentacion(id: number): Observable<Presentacion> { return this.http.get<Presentacion>(`${this.base}/presentaciones/${id}`); }
  actualizarPresentacion(id: number, body: Partial<PresentacionCreate>): Observable<Presentacion> { return this.http.put<Presentacion>(`${this.base}/presentaciones/${id}`, body); }
  eliminarPresentacion(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/presentaciones/${id}`); }

  // Almacén
  listarAlmacenes(params?: any): Observable<AlmacenListResponse> {
    return this.http.get<AlmacenListResponse>(`${this.base}/almacenes`, { params: this.limpiarParametros(params || {}) });
  }
  obtenerAlmacen(id: number): Observable<Almacen> { return this.http.get<Almacen>(`${this.base}/almacenes/${id}`); }
  crearAlmacen(body: AlmacenCreate): Observable<Almacen> { return this.http.post<Almacen>(`${this.base}/almacenes`, body); }
  actualizarAlmacen(id: number, body: Partial<AlmacenCreate>): Observable<Almacen> { return this.http.put<Almacen>(`${this.base}/almacenes/${id}`, body); }
  eliminarAlmacen(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/almacenes/${id}`); }
  listarLotes(params?: any): Observable<LoteListResponse> {
    return this.http.get<LoteListResponse>(`${this.base}/lotes`, { params: this.limpiarParametros(params || {}) });
  }
  ingresarLote(body: LoteIngresoCreate): Observable<Lote> { return this.http.post<Lote>(`${this.base}/lotes/ingreso`, body); }
  ajustarLote(body: LoteAjusteCreate): Observable<Lote> { return this.http.post<Lote>(`${this.base}/lotes/ajuste`, body); }
  listarKardex(params?: any): Observable<KardexListResponse> {
    return this.http.get<KardexListResponse>(`${this.base}/kardex`, { params: this.limpiarParametros(params || {}) });
  }
  kardexPorLote(loteId: number): Observable<KardexListResponse> { return this.http.get<KardexListResponse>(`${this.base}/kardex/lote/${loteId}`); }

  // Flujo
  crearRequisicion(body: RequisicionCreate): Observable<Requisicion> { return this.http.post<Requisicion>(`${this.base}/requisiciones`, body); }
  listarRequisiciones(params?: any): Observable<RequisicionListResponse> {
    return this.http.get<RequisicionListResponse>(`${this.base}/requisiciones`, { params: this.limpiarParametros(params || {}) });
  }
  obtenerRequisicion(id: number): Observable<Requisicion> { return this.http.get<Requisicion>(`${this.base}/requisiciones/${id}`); }
  aprobarRequisicion(id: number, obs = ''): Observable<Requisicion> { return this.http.post<Requisicion>(`${this.base}/requisiciones/${id}/aprobar`, { observaciones: obs }); }
  rechazarRequisicion(id: number, obs = ''): Observable<Requisicion> { return this.http.post<Requisicion>(`${this.base}/requisiciones/${id}/rechazar`, { observaciones: obs }); }
  crearDespacho(body: DespachoCreate): Observable<Despacho> { return this.http.post<Despacho>(`${this.base}/despachos`, body); }
  listarDespachos(params?: any): Observable<DespachoListResponse> {
    return this.http.get<DespachoListResponse>(`${this.base}/despachos`, { params: this.limpiarParametros(params || {}) });
  }
  obtenerDespacho(id: number): Observable<Despacho> { return this.http.get<Despacho>(`${this.base}/despachos/${id}`); }
  despachar(id: number): Observable<Despacho> { return this.http.post<Despacho>(`${this.base}/despachos/${id}/despachar`, {}); }
  anularDespacho(id: number): Observable<Despacho> { return this.http.post<Despacho>(`${this.base}/despachos/${id}/anular`, {}); }

  // Servicios (encamamiento) — para listados de destino
  listarServicios(activo: boolean | null = true): Observable<any> {
    const params: any = {};
    if (activo !== null) params.activo = activo;
    return this.http.get(`${this.baseUrl}/encamamiento/`, {
      params: this.limpiarParametros(params),
    });
  }

  // Atenciones / Unidosis
  crearAtencion(body: AtencionCreate): Observable<Atencion> { return this.http.post<Atencion>(`${this.base}/atenciones`, body); }
  listarAtenciones(params?: any): Observable<AtencionListResponse> {
    return this.http.get<AtencionListResponse>(`${this.base}/atenciones`, { params: this.limpiarParametros(params || {}) });
  }
  obtenerAtencion(id: number): Observable<AtencionDetalle> { return this.http.get<AtencionDetalle>(`${this.base}/atenciones/${id}`); }
  finalizarAtencion(id: number): Observable<Atencion> { return this.http.post<Atencion>(`${this.base}/atenciones/${id}/finalizar`, {}); }
  registrarInsumoAtencion(id: number, body: AtencionInsumoCreate): Observable<AtencionInsumo> {
    return this.http.post<AtencionInsumo>(`${this.base}/atenciones/${id}/insumos`, body);
  }
  crearUnidosis(body: UnidosisCreate): Observable<Unidosis> { return this.http.post<Unidosis>(`${this.base}/unidosis`, body); }
  listarUnidosis(params?: any): Observable<UnidosisListResponse> {
    return this.http.get<UnidosisListResponse>(`${this.base}/unidosis`, { params: this.limpiarParametros(params || {}) });
  }
  obtenerUnidosis(id: number): Observable<Unidosis> { return this.http.get<Unidosis>(`${this.base}/unidosis/${id}`); }
  administrarUnidosis(id: number): Observable<Unidosis> { return this.http.post<Unidosis>(`${this.base}/unidosis/${id}/administrar`, {}); }
  cancelarUnidosis(id: number): Observable<Unidosis> { return this.http.post<Unidosis>(`${this.base}/unidosis/${id}/cancelar`, {}); }

  // ── Proceso completo (migración 091) ──
  listarListasBasicas(params?: any): Observable<ListaBasicaListResponse> {
    return this.http.get<ListaBasicaListResponse>(`${this.base}/listas-basicas`, { params: this.limpiarParametros(params || {}) });
  }
  crearListaBasica(body: ListaBasicaCreate): Observable<ListaBasica> { return this.http.post<ListaBasica>(`${this.base}/listas-basicas`, body); }
  actualizarListaBasica(id: number, body: ListaBasicaUpdate): Observable<ListaBasica> { return this.http.put<ListaBasica>(`${this.base}/listas-basicas/${id}`, body); }

  importarListaBasicaCsv(
    file: File,
    params?: { lista_basica_id?: number | null; almacen_id?: number | null; observaciones?: string },
  ): Observable<ImportarDocumentoCsvResultado> {
    const fd = new FormData(); fd.append('file', file);
    return this.http.post<ImportarDocumentoCsvResultado>(`${this.base}/listas-basicas/importar-csv`, fd, {
      params: this.limpiarParametros(params || {}),
    });
  }

  listarDictamenes(params?: any): Observable<DictamenTecnicoListResponse> {
    return this.http.get<DictamenTecnicoListResponse>(`${this.base}/dictamenes-tecnicos`, { params: this.limpiarParametros(params || {}) });
  }
  crearDictamen(body: DictamenTecnicoCreate): Observable<DictamenTecnico> { return this.http.post<DictamenTecnico>(`${this.base}/dictamenes-tecnicos`, body); }
  actualizarDictamen(id: number, body: DictamenTecnicoUpdate): Observable<DictamenTecnico> { return this.http.put<DictamenTecnico>(`${this.base}/dictamenes-tecnicos/${id}`, body); }
  autorizarDictamen(id: number): Observable<DictamenTecnico> { return this.http.post<DictamenTecnico>(`${this.base}/dictamenes-tecnicos/${id}/autorizar`, {}); }
  importarDictamenCsv(
    file: File,
    params?: {
      dictamen_tecnico_id?: number | null;
      lista_basica_id?: number | null;
      justificacion?: string;
      observaciones?: string;
    },
  ): Observable<ImportarDocumentoCsvResultado> {
    const fd = new FormData(); fd.append('file', file);
    return this.http.post<ImportarDocumentoCsvResultado>(`${this.base}/dictamenes-tecnicos/importar-csv`, fd, {
      params: this.limpiarParametros(params || {}),
    });
  }

  listarImportaciones(params?: { tipo?: string; skip?: number; limit?: number }): Observable<ImportacionInsumoListResponse> {
    return this.http.get<ImportacionInsumoListResponse>(`${this.base}/importaciones`, {
      params: this.limpiarParametros(params || {}),
    });
  }
  obtenerImportacion(id: number): Observable<ImportacionInsumo> {
    return this.http.get<ImportacionInsumo>(`${this.base}/importaciones/${id}`);
  }

  listarSolicitudesPedido(params?: any): Observable<SolicitudPedidoListResponse> {
    return this.http.get<SolicitudPedidoListResponse>(`${this.base}/solicitudes-pedido`, { params: this.limpiarParametros(params || {}) });
  }
  crearSolicitudPedido(body: SolicitudPedidoCreate): Observable<SolicitudPedido> { return this.http.post<SolicitudPedido>(`${this.base}/solicitudes-pedido`, body); }
  listarOrdenesCompra(params?: any): Observable<OrdenCompraListResponse> {
    return this.http.get<OrdenCompraListResponse>(`${this.base}/ordenes-compra`, { params: this.limpiarParametros(params || {}) });
  }
  crearOrdenCompra(body: OrdenCompraCreate): Observable<OrdenCompra> { return this.http.post<OrdenCompra>(`${this.base}/ordenes-compra`, body); }

  listarIngresosAlmacen(params?: any): Observable<IngresoAlmacenListResponse> {
    return this.http.get<IngresoAlmacenListResponse>(`${this.base}/ingresos-almacen`, { params: this.limpiarParametros(params || {}) });
  }
  crearIngresoAlmacen(body: IngresoAlmacenCreate): Observable<IngresoAlmacen> { return this.http.post<IngresoAlmacen>(`${this.base}/ingresos-almacen`, body); }

  listarInventariosACiegas(params?: any): Observable<InventarioACiegasListResponse> {
    return this.http.get<InventarioACiegasListResponse>(`${this.base}/inventarios-a-ciegas`, { params: this.limpiarParametros(params || {}) });
  }
  crearInventarioACiegas(body: InventarioACiegasCreate): Observable<InventarioACiegas> { return this.http.post<InventarioACiegas>(`${this.base}/inventarios-a-ciegas`, body); }
  rectificarInventarioACiegas(id: number): Observable<InventarioACiegas> { return this.http.post<InventarioACiegas>(`${this.base}/inventarios-a-ciegas/${id}/rectificar`, {}); }

  listarDevoluciones(params?: any): Observable<DevolucionListResponse> {
    return this.http.get<DevolucionListResponse>(`${this.base}/devoluciones`, { params: this.limpiarParametros(params || {}) });
  }
  crearDevolucion(body: DevolucionCreate): Observable<Devolucion> { return this.http.post<Devolucion>(`${this.base}/devoluciones`, body); }

  listarAsignacionesInsumo(params?: any): Observable<AsignacionInsumoListResponse> {
    return this.http.get<AsignacionInsumoListResponse>(`${this.base}/asignaciones-insumo`, { params: this.limpiarParametros(params || {}) });
  }
  crearAsignacionInsumo(body: AsignacionInsumoCreate): Observable<AsignacionInsumo> { return this.http.post<AsignacionInsumo>(`${this.base}/asignaciones-insumo`, body); }

  reporteMovimientosTurno(params?: any): Observable<ReporteMovimientosTurno> {
    return this.http.get<ReporteMovimientosTurno>(`${this.base}/reportes/movimientos-turno`, { params: this.limpiarParametros(params || {}) });
  }
  reporteMovimientosServicios(params?: any): Observable<ReporteMovimientosServicios> {
    return this.http.get<ReporteMovimientosServicios>(`${this.base}/reportes/movimientos-servicios`, { params: this.limpiarParametros(params || {}) });
  }
  reporteServicio(params?: any): Observable<ReporteServicio> {
    return this.http.get<ReporteServicio>(`${this.base}/reportes/servicio`, { params: this.limpiarParametros(params || {}) });
  }
  reporteStocks(params?: any): Observable<ReporteStocks> {
    return this.http.get<ReporteStocks>(`${this.base}/reportes/stocks`, { params: this.limpiarParametros(params || {}) });
  }
}
