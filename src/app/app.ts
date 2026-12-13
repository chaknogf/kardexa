import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { ThemeService } from './service/theme.service';

/**
 * Raíz de Kardexa.
 *
 * Solo monta el router; el tema se instancia aquí para aplicarse antes de la
 * primera pantalla visible.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class App {
  private readonly theme = inject(ThemeService);
}
