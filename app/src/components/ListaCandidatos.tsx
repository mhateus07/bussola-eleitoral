"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { CandidatoResumo } from "@/data/tipos";

function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(new RegExp("[\\u0300-\\u036f]", "g"), "")
    .toLowerCase();
}

export default function ListaCandidatos({
  candidatos,
  hrefBase,
}: {
  candidatos: CandidatoResumo[];
  hrefBase: string;
}) {
  const [busca, setBusca] = useState("");

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim());
    if (!termo) return candidatos;
    return candidatos.filter(
      (c) =>
        normalizar(c.nomeUrna).includes(termo) ||
        normalizar(c.partido).includes(termo) ||
        c.numero.startsWith(termo),
    );
  }, [candidatos, busca]);

  return (
    <div className="flex flex-col gap-3">
      {candidatos.length > 20 && (
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder={`Buscar entre ${candidatos.length} candidatos por nome, partido ou número...`}
          className="w-full rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[var(--ink)] placeholder:text-[var(--faint)] focus:border-[var(--brand)] focus:outline-none"
        />
      )}

      {filtrados.length === 0 ? (
        <p className="py-6 text-center text-[var(--muted)]">
          Nenhum candidato encontrado para &quot;{busca}&quot;.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtrados.map((c) => (
            <li key={c.id}>
              <Link
                href={`${hrefBase}/${c.id}`}
                className="flex items-center justify-between gap-4 rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] px-4 py-4 transition-colors hover:border-[var(--brand)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="mono flex h-10 min-w-10 flex-none items-center justify-center rounded-full bg-[var(--brand-soft)] px-1.5 text-sm font-bold text-[var(--brand-ink)]">
                    {c.numero}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-bold">{c.nomeUrna}</p>
                    <p className="truncate text-sm text-[var(--muted)]">
                      {c.partido}
                      {c.coligacao ? ` · ${c.coligacao}` : ""}
                    </p>
                  </div>
                </div>
                <span className="flex-none text-sm text-[var(--muted)]">
                  Ver ficha →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
