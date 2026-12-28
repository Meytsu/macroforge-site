// Ícones dos botões de download; usam a cor do texto do botão.
const base = "h-5 w-5 shrink-0";

export function IconeAndroid() {
  return (
    <svg viewBox="0 0 24 24" className={base} fill="currentColor" aria-hidden="true">
      <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24c-2.86-1.21-6.08-1.21-8.94 0L5.65 5.67c-.19-.29-.58-.38-.87-.2-.28.18-.37.54-.22.83L6.4 9.48C3.3 11.25 1.28 14.44 1 18h22c-.28-3.56-2.3-6.75-5.4-8.52zM7 15.25c-.69 0-1.25-.56-1.25-1.25S6.31 12.75 7 12.75 8.25 13.31 8.25 14 7.69 15.25 7 15.25zm10 0c-.69 0-1.25-.56-1.25-1.25s.56-1.25 1.25-1.25 1.25.56 1.25 1.25-.56 1.25-1.25 1.25z" />
    </svg>
  );
}

export function IconeWindows() {
  return (
    <svg viewBox="0 0 24 24" className={base} fill="currentColor" aria-hidden="true">
      <path d="M3 5.5l7.5-1.1v7.1H3zM11.5 4.25L21 3v8.5h-9.5zM3 12.5h7.5v7.1L3 18.5zM11.5 12.5H21V21l-9.5-1.25z" />
    </svg>
  );
}
