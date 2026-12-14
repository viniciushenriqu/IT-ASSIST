import { useState } from 'react'
import Sidebar from './components/Sidebar'
import type { Pagina } from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import NovoChamado from './pages/NovoChamado'
import Historico from './pages/Historico'
import Relatorios from './pages/Relatorios'
import Configuracoes from './pages/Configuracoes'

export default function App() {
  const [pagina, setPagina] = useState<Pagina>('dashboard')

  return (
    <div className="app">
      <Sidebar paginaAtual={pagina} onNavegar={setPagina} />
      <div className="area-conteudo">
        <Header />
        <main className="conteudo">
          {pagina === 'dashboard' && <Dashboard />}
          {pagina === 'novo-chamado' && <NovoChamado />}
          {pagina === 'solicitacoes' && <Historico />}
          {pagina === 'relatorios' && <Relatorios />}
          {pagina === 'configuracoes' && <Configuracoes />}
        </main>
      </div>
    </div>
  )
}
