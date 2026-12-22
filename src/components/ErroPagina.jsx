import { Component } from 'react'
// Protege o app: se uma página falhar, mostra um aviso em vez de uma tela em branco.
export default class ErroPagina extends Component {
  state = { erro: null }
  static getDerivedStateFromError(erro) { return { erro } }
  componentDidCatch(erro) { console.error('Erro na página:', erro) }
  render() {
    if (!this.state.erro) return this.props.children
    return (<div className="card"><h1 style={{ fontSize: '1.4rem' }}>Algo deu errado ao abrir esta página</h1>
      <p className="sub">O resto do MotorLab continua funcionando. Tente outra aba ou recarregue a página.</p>
      <div className="acoes"><button className="btn" onClick={() => location.reload()}>Recarregar</button><a className="btn alt" href="#/">Ir para o Dashboard</a></div></div>)
  }
}
