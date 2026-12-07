import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

/**
 * Parser para o formato de CSV do TSE: ISO-8859-1, delimitador ";",
 * todo campo entre aspas duplas, aspas internas escapadas como "".
 */
function parseLine(line: string, delimiter: string): string[] {
  const fields: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      fields.push(field);
      field = "";
    } else {
      field += ch;
    }
  }
  fields.push(field);
  return fields;
}

/**
 * Valores que o TSE usa como placeholder para "não informado" ou
 * "não se aplica". Nunca devem ser tratados como dado real.
 */
const PLACEHOLDERS = new Set(["#NE", "#NULO", "#NULO#", "-1", "-3", "-4", ""]);

export function normalizarPlaceholder(v: string | undefined): string | null {
  if (v === undefined) return null;
  const trimmed = v.trim();
  if (PLACEHOLDERS.has(trimmed)) return null;
  return trimmed;
}

/**
 * Também serve pros CSVs da Câmara, que usam o mesmo formato mas em
 * UTF-8 com BOM (passar encoding "utf8").
 */
export async function* lerCsvTse(
  caminho: string,
  delimiter = ";",
  encoding: BufferEncoding = "latin1",
): AsyncGenerator<Record<string, string>> {
  const rl = createInterface({
    input: createReadStream(caminho, { encoding }),
    crlfDelay: Infinity,
  });

  let header: string[] | null = null;
  // campo entre aspas pode ter quebra de linha (ementas da Câmara têm):
  // enquanto o nº de aspas acumulado for ímpar, o registro continua na
  // próxima linha ("" escapado soma 2, não altera a paridade)
  let pendente = "";
  let aspas = 0;
  for await (const linha of rl) {
    pendente = pendente ? `${pendente}\n${linha}` : linha;
    for (const ch of linha) if (ch === '"') aspas++;
    if (aspas % 2 === 1) continue;
    const line = pendente;
    pendente = "";
    aspas = 0;
    if (line.length === 0) continue;
    const fields = parseLine(line, delimiter);
    if (!header) {
      header = fields.map((f, i) => (i === 0 ? f.replace(/^\uFEFF/, "") : f));
      continue;
    }
    const row: Record<string, string> = {};
    header.forEach((col, i) => {
      row[col] = fields[i] ?? "";
    });
    yield row;
  }
}

/** Converte "29000,00" (formato monetário do TSE) em número. */
export function parseValorTse(v: string | undefined): number | null {
  const norm = normalizarPlaceholder(v);
  if (norm === null) return null;
  const n = Number(norm.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}
