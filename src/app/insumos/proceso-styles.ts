/** Estilos compartidos por las pantallas del proceso completo de insumos. */
export const PROCESO_STYLES = `
  .page {
    display: grid;
    gap: var(--theme-space-4);
    padding: var(--theme-space-4);
    max-width: 64rem;
    margin-inline: auto;
  }
  .page-head h2 { margin: 0; }
  .page-head {
    display: flex;
    flex-wrap: wrap;
    gap: var(--theme-space-2);
    align-items: start;
    justify-content: space-between;
  }
  .eyebrow {
    margin: 0 0 2px;
    font-size: var(--theme-font-size-xs);
    font-weight: var(--theme-font-weight-bold);
    letter-spacing: 0.6px;
    text-transform: uppercase;
    color: var(--theme-primary-light);
  }
  .muted {
    margin: var(--theme-space-1) 0 0;
    color: var(--theme-text-muted);
    font-size: var(--theme-font-size-sm);
  }
  .section-head {
    display: flex;
    flex-wrap: wrap;
    gap: var(--theme-space-2);
    align-items: center;
    justify-content: space-between;
  }
  .section-title { margin: 0 0 var(--theme-space-2); }
  .section-head .section-title { margin: 0; }
  .form-card,
  .listado { display: grid; gap: var(--theme-space-3); }
  .field { display: grid; gap: var(--theme-space-1); }
  .fila {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
    gap: var(--theme-space-2);
  }
  .lineas { list-style: none; display: grid; gap: var(--theme-space-2); margin: 0; padding: 0; }
  .linea {
    display: grid;
    gap: var(--theme-space-2);
    padding: var(--theme-space-2);
    border: var(--theme-border-width) solid var(--theme-border);
    border-radius: var(--theme-radius-md);
    background: var(--theme-surface-raised);
  }
  @media (min-width: 48rem) {
    .linea { grid-template-columns: minmax(0, 1fr) auto auto; align-items: end; }
  }
  .linea-info { min-width: 0; }
  .linea-title { margin: 0; font-weight: var(--theme-font-weight-bold); overflow-wrap: anywhere; }
  .linea-sub { margin: 0; font-size: var(--theme-font-size-sm); color: var(--theme-text-muted); }
  .linea-code { margin: 0; font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); }
  .linea-campo { display: grid; gap: 2px; min-width: 7rem; }
  .empty {
    margin: 0;
    padding: var(--theme-space-3);
    border: 1px dashed var(--theme-border);
    border-radius: var(--theme-radius-md);
    color: var(--theme-text-muted);
    font-size: var(--theme-font-size-sm);
    text-align: center;
  }
  .alerta {
    margin: 0;
    padding: var(--theme-space-2);
    border-radius: var(--theme-radius-md);
    font-size: var(--theme-font-size-sm);
  }
  .alerta--error { color: var(--theme-danger-soft); background: var(--theme-danger-dim); }
  .alerta--ok { color: var(--theme-success); background: var(--theme-success-dim); }
  .error { color: var(--theme-danger-soft); font-size: var(--theme-font-size-xs); }
  .doc-card {
    display: grid;
    gap: var(--theme-space-2);
    padding: var(--theme-space-3);
    border: var(--theme-border-width) solid var(--theme-border);
    border-radius: var(--theme-radius-md);
    background: var(--theme-surface);
  }
  .doc-head {
    display: flex;
    flex-wrap: wrap;
    gap: var(--theme-space-2);
    align-items: start;
    justify-content: space-between;
  }
  .doc-numero { margin: 0; font-weight: var(--theme-font-weight-bold); font-variant-numeric: tabular-nums; }
  .doc-meta { margin: 0; font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); }
  .doc-detalles { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .doc-detalles li {
    display: flex;
    flex-wrap: wrap;
    gap: 4px var(--theme-space-2);
    justify-content: space-between;
    padding-top: 4px;
    border-top: 1px solid var(--theme-border);
    font-size: var(--theme-font-size-sm);
  }
  .doc-detalles .detalle-sub { flex-basis: 100%; font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); }
  .doc-obs { margin: 0; font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); }
  .acciones { display: flex; flex-wrap: wrap; gap: var(--theme-space-2); }
  .tabla-wrap {
    overflow-x: auto;
    border: var(--theme-border-width) solid var(--theme-border);
    border-radius: var(--theme-radius-md);
    background: var(--theme-surface);
  }
  .theme-table { border-collapse: collapse; width: 100%; }
  .theme-table th,
  .theme-table td {
    padding: var(--theme-space-2);
    border-bottom: 1px solid var(--theme-border);
    text-align: left;
    font-size: var(--theme-font-size-sm);
    white-space: nowrap;
  }
  .theme-table th { font-size: var(--theme-font-size-xs); color: var(--theme-text-muted); }
  .theme-table tbody tr:last-child td { border-bottom: 0; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .checkline { display: flex; align-items: center; gap: var(--theme-space-2); font-size: var(--theme-font-size-sm); }
  .file-btn { cursor: pointer; text-align: center; }
  .file-btn--busy { opacity: .6; pointer-events: none; }
  @media (prefers-reduced-motion: reduce) {
    * { transition: none !important; animation: none !important; }
  }
`;
