/**
 * Entorno de producción.
 *
 * Se asume que Kardexa se sirve bajo el mismo dominio que `back_sys`
 * (p. ej. https://www.htecpan.com/kardexa) y que la API queda en `/fah`.
 * Al ser mismo origen no se requiere CORS. Si se despliega en otro dominio,
 * agregar el origen a `CORS_ORIGINS` en el backend.
 */
export const environment = {
  production: true,
  appName: 'Kardexa',
  apiUrl: '/fah',
};
