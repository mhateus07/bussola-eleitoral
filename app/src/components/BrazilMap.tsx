"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import brmap from "@/data/brmap.json";

type BrMapData = {
  viewBox: string;
  paths: Record<string, { n: string; d: string }>;
};

const { viewBox, paths } = brmap as BrMapData;

export default function BrazilMap() {
  const router = useRouter();
  const [hover, setHover] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        viewBox={viewBox}
        className="w-full max-w-md"
        role="img"
        aria-label="Mapa do Brasil por estado"
      >
        {Object.entries(paths).map(([uf, o]) => (
          <path
            key={uf}
            d={o.d}
            className="cursor-pointer stroke-[var(--line)] stroke-[1.1] transition-colors duration-100 [fill:var(--surface)] hover:[fill:var(--brand-soft)] hover:stroke-[var(--brand)]"
            onMouseEnter={() => setHover(uf)}
            onMouseLeave={() => setHover(null)}
            onClick={() => router.push(`/${uf.toLowerCase()}`)}
            onKeyDown={(e) => {
              if (e.key === "Enter") router.push(`/${uf.toLowerCase()}`);
            }}
            tabIndex={0}
            role="button"
            aria-label={`Ver cargos de ${o.n}`}
          />
        ))}
      </svg>
      <p className="min-h-[1.5rem] text-center font-bold text-[var(--muted)]">
        {hover
          ? `${paths[hover].n} — clique para ver os cargos`
          : "Passe o mouse sobre um estado e clique para abrir"}
      </p>
    </div>
  );
}
