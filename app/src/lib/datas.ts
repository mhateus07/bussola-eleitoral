/**
 * Datas das fontes vêm como "2026-10-14" ou "2026-10-14T20:29:00" (hora
 * de Brasília, sem fuso). Formatar pela string, não via `new Date()` —
 * "2026-10-14" é lido como UTC e vira dia 13 no fuso do Brasil.
 */
const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

export function dataBr(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export function horaBr(iso: string): string | null {
  return iso.length > 10 ? iso.slice(11, 16) : null;
}

export function mesAnoBr(iso: string): string {
  const [y, m] = iso.slice(0, 7).split("-");
  return `${MESES[Number(m) - 1]} de ${y}`;
}
