import type { DadoComFonte } from "@/data/tipos";

function formatarData(iso?: string) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("pt-BR");
}

export default function CampoFonte<T>({
  label,
  dado,
  formatar,
}: {
  label: string;
  dado: DadoComFonte<T>;
  formatar?: (v: T) => string;
}) {
  const valorExibido =
    dado.valor === null
      ? "Não informado"
      : formatar
        ? formatar(dado.valor)
        : String(dado.valor);

  return (
    <div className="border-b border-[var(--line)] py-3 last:border-0">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
        {label}
      </p>
      <p className={dado.valor === null ? "italic text-[var(--faint)]" : ""}>
        {valorExibido}
      </p>
      {dado.valor !== null && dado.fonte && (
        <p className="mt-0.5 text-xs text-[var(--faint)]">
          Fonte: {dado.link ? (
            <a href={dado.link} target="_blank" rel="noopener noreferrer" className="underline">
              {dado.fonte}
            </a>
          ) : (
            dado.fonte
          )}
          {dado.data ? ` · atualizado em ${formatarData(dado.data)}` : ""}
        </p>
      )}
    </div>
  );
}
