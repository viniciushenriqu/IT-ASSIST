interface BarraHorizontalProps {
  dados: { rotulo: string; valor: number }[];
}

export default function BarraHorizontal({ dados }: BarraHorizontalProps) {
  const maximo = Math.max(...dados.map((item) => item.valor), 0);

  return (
    <div className="barras-horizontal">
      {dados.map((item) => {
        const percentual = maximo > 0 ? (item.valor / maximo) * 100 : 0;
        return (
          <div key={item.rotulo} className="barra-item">
            <span className="barra-rotulo">{item.rotulo}</span>
            <div className="barra-traco" role="presentation">
              <div className="barra-preenchimento" style={{ width: `${percentual}%` }} />
            </div>
            <span className="barra-valor">{item.valor}</span>
          </div>
        );
      })}
    </div>
  );
}
