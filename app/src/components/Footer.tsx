export default function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--surface)] py-6">
      <div className="mx-auto max-w-5xl px-4 text-sm text-[var(--muted)] sm:px-6">
        <p>
          Bússola Eleitoral — protótipo em desenvolvimento da Impulsio
          Digital. Os candidatos e dados exibidos nesta versão são{" "}
          <strong>fictícios</strong> e servem apenas para demonstrar a
          navegação e o formato das fichas. No produto final, cada
          informação virá de fonte oficial (TSE, TCU, Câmara e Senado) com
          link para o documento original.
        </p>
      </div>
    </footer>
  );
}
