/**
 * "ELEITO POR QP" → "Eleito por quociente partidário". Mantém o texto
 * oficial do TSE (DS_SIT_TOT_TURNO), só expande a sigla que o eleitor
 * não conhece.
 */
export function resultadoLegivel(resultadoTse: string): string {
  const t = resultadoTse.toLowerCase().replace(/\bqp\b/, "quociente partidário");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
