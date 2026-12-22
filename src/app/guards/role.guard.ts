import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../service/auth.service';

/**
 * Restringe una ruta a los roles indicados.
 *
 * `admin` siempre pasa; los demás roles se comparan con el valor de `role`
 * que entrega `back_sys` (jefe_farmacia, auxiliar_farmacia,
 * estadistica_farmacia, bodega, jefe_servicio, subdirector_enfermeria, ...).
 */
export const roleGuard = (roles: readonly string[]): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  return auth.tieneRol(roles) ? true : router.createUrlTree(['/flujo']);
};
