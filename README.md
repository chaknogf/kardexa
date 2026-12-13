# Kardexa

Frontend Angular del **flujo operativo de insumos, farmacia y enfermería** del
Hospital General Tipo I de Tecpán Guatemala. Consume el mismo backend de la app
médica (`back_sys`, FastAPI) sin modificarlo y sin interferir con la sesión de
MedicalApp (`hospital3`).

El nombre viene del **kardex**, el registro de movimientos que da trazabilidad a
cada existencia: la aplicación existe para que ese libro cuadre desde que
enfermería solicita hasta que el insumo se administra al paciente.

## Flujo que cubre

1. **Enfermería** crea una requisición para su servicio.
2. **Farmacia** aprueba o rechaza la requisición.
3. **Farmacia** prepara y ejecuta el despacho: el stock baja por lote (FEFO) y
   queda registrado en kardex.
4. **Farmacia** prepara unidosis por paciente.
5. **Enfermería** administra la unidosis o registra el consumo en la atención.
6. El **kardex** conserva la trazabilidad completa.

El tablero `/flujo` resume las bandejas de cada etapa y propone la siguiente
acción según el rol.

## Requisitos

- Node.js 22+
- pnpm 12 (`corepack enable`)

## Desarrollo

```bash
pnpm install
pnpm start
```

- App: http://localhost:4300 (distinto de `hospital3`, que usa 4200).
- El dev server usa `proxy.conf.json`: las llamadas a `/api/*` se reescriben a
  `http://localhost:8000/*`, por lo que **no hace falta tocar CORS** ni el
  backend.

El backend debe estar corriendo en `http://localhost:8000` con la API de
`back_sys`.

## Producción

```bash
pnpm build
```

El build de producción usa `src/environments/environment.prod.ts`, que apunta a
`/fah` (el `root_path` de `back_sys`). Está pensado para servirse **en el mismo
origen** que el backend (por ejemplo `https://www.htecpan.com/kardexa`), de modo
que tampoco se requiere CORS. Si se publica en otro dominio, hay que agregar el
origen a `CORS_ORIGINS` en el backend.

## Estructura

```
src/app/
  principal/login/        inicio de sesión (JWT propio, claves kdx_*)
  principal/flujo/        tablero del flujo y pendientes
  shared/shell/           layout con navegación por áreas y roles
  shared/icon.component   iconos SVG internos
  shared/paciente-picker  búsqueda de pacientes
  insumos/                modelos, InsumosService y selector de presentaciones
  farmacia/               catálogo, almacenes, kardex, requisiciones,
                          despachos, unidosis y documentos imprimibles
  enfermeria/             solicitudes, atenciones y administración de unidosis
  service/                auth, interceptores, API base, tema y flujo
  guards/                 authGuard y roleGuard
src/styles/               tokens, temas y utilidades (misma identidad visual)
```

## Roles

| Rol | Acceso |
| --- | --- |
| `paramedic` | Enfermería: solicitar, atenciones, administrar unidosis |
| `jefe_farmacia` / `auxiliar_farmacia` | Insumos y farmacia completos |
| `admin` | Todo |

La autoridad real es el backend; la interfaz solo oculta lo que el rol no puede
ejecutar.

## Aislamiento respecto a MedicalApp

- No se modifica `hospital3` ni `back_sys`.
- La sesión se guarda con claves `kdx_*` (no comparte token con MedicalApp).
- Corre en otro puerto en desarrollo y puede desplegarse en otra ruta.
- No reutiliza el stack offline/Dexie de la app médica: este flujo requiere
  stock y estados frescos.
# kardexa
# kardexa
