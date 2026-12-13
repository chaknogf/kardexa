/**
 * Entorno de desarrollo.
 *
 * `apiUrl` apunta al proxy de `ng serve` (ver `proxy.conf.json`), que reenvía
 * `/api/*` a `http://localhost:8000/*`. Así evitamos depender de CORS y no
 * tocamos la configuración del backend que ya usa la app médica.
 */
export const environment = {
  production: false,
  appName: 'Kardexa',
  apiUrl: '/api',
};
