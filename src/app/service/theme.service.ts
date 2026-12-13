import { Injectable, effect, signal } from '@angular/core';

/** Temas visuales disponibles (hojas en `src/styles/themes`). */
export const REGISTERED_THEMES = [
  { name: 'current', bsTheme: 'dark' },
  { name: 'noir', bsTheme: 'light' },
  { name: 'cerulean', bsTheme: 'light' },
  { name: 'cyber-brutalism', bsTheme: 'dark' },
] as const;

export type ThemeName = (typeof REGISTERED_THEMES)[number]['name'];

const STORAGE_KEY = 'kdx_theme';

/** Aplica el tema semántico en la raíz del documento y lo conserva. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<ThemeName>(this.load());

  constructor() {
    effect(() => this.apply(this.theme()));
  }

  get themes(): typeof REGISTERED_THEMES {
    return REGISTERED_THEMES;
  }

  setTheme(name: string): void {
    if (!REGISTERED_THEMES.some((t) => t.name === name)) return;
    this.theme.set(name as ThemeName);
    localStorage.setItem(STORAGE_KEY, name);
  }

  toggleTheme(): void {
    const index = REGISTERED_THEMES.findIndex((t) => t.name === this.theme());
    const next = REGISTERED_THEMES[(index + 1) % REGISTERED_THEMES.length];
    this.setTheme(next.name);
  }

  private load(): ThemeName {
    const saved = localStorage.getItem(STORAGE_KEY);
    return REGISTERED_THEMES.some((t) => t.name === saved)
      ? (saved as ThemeName)
      : 'current';
  }

  private apply(name: ThemeName): void {
    const theme = REGISTERED_THEMES.find((t) => t.name === name) ?? REGISTERED_THEMES[0];
    document.documentElement.setAttribute('data-theme', theme.name);
    document.body.setAttribute('data-bs-theme', theme.bsTheme);
  }
}
