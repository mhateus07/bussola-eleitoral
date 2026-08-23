export default function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--surface)] py-6">
      <div className="mx-auto max-w-5xl px-4 text-sm text-[var(--muted)] sm:px-6">
        <p>
          Bússola Eleitoral — em desenvolvimento pela Impulsio Digital. Os
          dados de candidatos são <strong>reais</strong>, do Portal de Dados
          Abertos do TSE — Presidente, Governador, Senador, Deputado Federal
          e Deputado Estadual, sempre camada verde (registro, escolaridade,
          bens e finanças de campanha). Campos sem fonte oficial disponível
          ainda aparecem como &quot;não informado&quot; — nunca inferidos.
          Processos e situação de inelegibilidade entram numa fase seguinte,
          com validação jurídica prévia.
        </p>
      </div>
    </footer>
  );
}
