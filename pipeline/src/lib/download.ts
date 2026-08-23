import { createWriteStream, existsSync, mkdirSync } from "node:fs";
import { pipeline as streamPipeline } from "node:stream/promises";
import path from "node:path";
import unzipper from "unzipper";

/**
 * O CDN do TSE (cdn.tse.jus.br) fica atrás de bot-protection da Akamai que
 * bloqueia curl e outros clientes HTTP "crus" (fingerprint de TLS/HTTP2),
 * mas responde normalmente ao fetch nativo do Node. Não trocar por curl/wget
 * num script de shell sem testar de novo.
 */
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

export async function baixarZip(
  url: string,
  destDir: string,
  opts: { forcar?: boolean } = {},
): Promise<string> {
  mkdirSync(destDir, { recursive: true });
  const nomeArquivo = path.basename(new URL(url).pathname);
  const zipPath = path.join(destDir, nomeArquivo);
  const marker = `${zipPath}.done`;

  if (!opts.forcar && existsSync(marker)) {
    return zipPath;
  }

  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok || !res.body) {
    throw new Error(`Falha ao baixar ${url}: HTTP ${res.status}`);
  }

  await streamPipeline(
    res.body as unknown as NodeJS.ReadableStream,
    createWriteStream(zipPath),
  );
  createWriteStream(marker).end();

  return zipPath;
}

export async function extrairZip(zipPath: string, destDir: string): Promise<string[]> {
  mkdirSync(destDir, { recursive: true });
  const directory = await unzipper.Open.file(zipPath);
  const extraidos: string[] = [];

  for (const file of directory.files) {
    if (file.type === "Directory") continue;
    const destPath = path.join(destDir, file.path);
    mkdirSync(path.dirname(destPath), { recursive: true });
    await streamPipeline(file.stream(), createWriteStream(destPath));
    extraidos.push(destPath);
  }

  return extraidos;
}
