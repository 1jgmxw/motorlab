import { todasAulas } from '../data/modules.js'
import { conteudo } from '../data/conteudo.js'
// itens: { aula: 'm1-a5' } ou { to: '#/glossario', rot: 'Glossário' }
export default function Atalhos({ itens }) {
  return (<nav className="atalhos-sim" aria-label="Aprofundar o assunto"><span className="sub peq">Aprofundar:</span>
    {itens.map(i => {
      if (!i.aula) return <a key={i.to} className="lk" href={i.to}>{i.rot}</a>
      const a = todasAulas.find(x => x.id === i.aula)
      return conteudo[i.aula] ? <a key={i.aula} className="lk" href={'#/aula/' + i.aula}>Aula: {a.titulo}</a> : <span key={i.aula} className="pill">Aula em breve: {a.titulo}</span>
    })}</nav>)
}
