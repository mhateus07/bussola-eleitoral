/**
 * Slug de candidato = "{sqCandidato}-{nome-urna-em-kebab-case}". O prefixo
 * numérico (SQ_CANDIDATO, identificador oficial do TSE) é a chave real de
 * busca — o resto é só pra URL ficar legível. Nunca casar por nome sozinho
 * (ver CLAUDE.md, regra anti-homônimo).
 */
export function slugCandidato(sqCandidato: string, nomeUrna: string): string {
  const nomeSlug = nomeUrna
    .normalize("NFD")
    .replace(new RegExp("[\\u0300-\\u036f]", "g"), "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${sqCandidato}-${nomeSlug}`;
}

export function sqCandidatoDoSlug(slug: string): string {
  return slug.split("-")[0];
}
