import { existsSync, statSync } from "node:fs";
import { createReadStream } from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const BASE_DIR = path.join(process.cwd(), "..", "pipeline", "data", "extraido");

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ segments: string[] }> },
) {
  const { segments } = await params;
  const resolved = path.join(BASE_DIR, ...segments);

  // nunca sair de BASE_DIR (proteção contra path traversal via "..")
  if (!resolved.startsWith(BASE_DIR + path.sep) && resolved !== BASE_DIR) {
    return NextResponse.json({ erro: "Caminho inválido" }, { status: 400 });
  }
  if (!existsSync(resolved) || !statSync(resolved).isFile() || !resolved.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ erro: "Documento não encontrado" }, { status: 404 });
  }

  const stream = createReadStream(resolved);
  const webStream = new ReadableStream({
    start(controller) {
      stream.on("data", (chunk) => controller.enqueue(chunk));
      stream.on("end", () => controller.close());
      stream.on("error", (err) => controller.error(err));
    },
    cancel() {
      stream.destroy();
    },
  });

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${path.basename(resolved)}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
