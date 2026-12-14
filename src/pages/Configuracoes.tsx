export default function Configuracoes() {
  return (
    <div className="pagina">
      <h2 className="pagina-titulo">Configurações</h2>
      <div className="grade grade-dois">
        <section className="card">
          <h3 className="secao-titulo">Identificação do usuário</h3>
          <p>Ana Souza</p>
        </section>
        <section className="card">
          <h3 className="secao-titulo">Status do backend</h3>
          <p>
            <span className="ponto-indicador" />
            Operacional
          </p>
        </section>
      </div>
      <section className="card">
        <h3 className="secao-titulo">Integração com a IA</h3>
        <p>A integração com o Google Gemini será implementada na próxima etapa. A chave permanece exclusivamente no backend.</p>
      </section>
    </div>
  );
}
