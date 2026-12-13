import { Component, Input } from '@angular/core';

/**
 * Iconos SVG internos de la interfaz.
 *
 * Catálogo cerrado y seguro (sin HTML externo): el nombre se resuelve contra
 * el mapa y se inserta con `innerHTML` desde una constante controlada.
 */
const ICONS: Record<string, string> = {
  flujo:
    '<path d="M4 5h6v6H4zM14 5h6v6h-6zM9 18h6v-4H9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 11v3h10v-3M12 14v4" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  caja:
    '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  farmacia:
    '<path d="M9 3h6M12 3v6M7 9h10l1.5 9a2 2 0 0 1-2 2.3H7.5a2 2 0 0 1-2-2.3L7 9Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 15h5" stroke="currentColor" stroke-width="1.8"/>',
  enfermeria:
    '<path d="M12 21s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 11c0 5.65-7 10-7 10Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 9v5M9.5 11.5h5" stroke="currentColor" stroke-width="1.8"/>',
  kardex:
    '<path d="M5 4h11l3 3v13H5z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 9h8M8 13h8M8 17h5" stroke="currentColor" stroke-width="1.8"/>',
  informe:
    '<path d="M5 4h14v16H5z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 15v-3M12 15V8M16 15v-5" stroke="currentColor" stroke-width="1.8"/>',
  salir:
    '<path d="M14 4H6v16h8M10 12h10m-3-3 3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  menu:
    '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  cerrar:
    '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  recargar:
    '<path d="M20 12a8 8 0 1 1-2.34-5.66M20 5v5h-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  alerta:
    '<path d="M12 3 2.5 20h19L12 3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 9v5M12 17.2v.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  check:
    '<path d="m5 12 5 5L20 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
};

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    <svg
      [attr.width]="size"
      [attr.height]="size"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      [innerHTML]="path"
    ></svg>
  `,
  styles: [':host{display:inline-flex;align-items:center;justify-content:center;line-height:0}'],
})
export class IconComponent {
  @Input() name = 'flujo';
  @Input() size: number | string = 24;

  get path(): string {
    return ICONS[this.name] ?? ICONS['flujo'];
  }
}
