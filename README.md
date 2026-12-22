# MotorLab
Plataforma educacional de mecânica e tecnologia automotiva.

## Tecnologias
React 18 (interface), Vite (servidor e build), CSS puro e lucide-react (ícones).

## Como executar
```
npm install
npm run dev
```
Abra o endereço mostrado (normalmente http://localhost:5173).

## Estrutura
src/components (Sidebar, barra de progresso) · src/pages (telas) · src/data (módulos, aulas, glossário) · src/utils (progresso em localStorage) · src/styles

## Concluído (etapa 1)
Visual com conta-giros no dashboard e ícones Lucide, aulas 1 e 2 do Módulo 1, glossário, progresso local, anatomia 2D detalhada, ciclo de 4 tempos, simuladores de potência e mistura, 3 diagnósticos, questionários e configurações.

## Pendente
Demais aulas, simulação do turbo, 3 diagnósticos restantes, questionários por módulo, melhoria visual (ícones, ilustrações).

## Próximos passos
Escrever as aulas 3 a 8 do Módulo 1; depois a Anatomia do motor em SVG.

## Fontes de referência
- U.S. Department of Energy, Internal Combustion Engine Basics.
- Alternative Fuels Data Center (DOE), Hybrid Electric Vehicles.
- Wong e Tung (2016), Overview of automotive engine friction and reduction trends, Friction (CC BY 4.0).
- Ministério do Trabalho e Habilidades da Etiópia (2022), Apply Automotive Mechanical System Fundamentals.
Os textos das aulas foram reescritos em português; cada aula lista suas fontes.

## Dashboard (v0.3)
- Indicadores reais: tempo de estudo (segundos com uma aula aberta, aba visível), sequência de dias, aproveitamento nos quizzes e aulas concluídas. Tudo vem do `localStorage`, sem dados fictícios.
- "Continue aprendendo": última aula aberta, progresso do módulo e botão para retomar (ou ir à próxima aula com conteúdo).
- Progresso por módulo, destaque do laboratório (turbo marcado como "Em desenvolvimento"), prévia da anatomia e curiosidades.
- Novos campos salvos em `motorlab:progresso`: `ultima`, `dias`, `tempo`. Quem já usava o site mantém o progresso anterior.

## Anatomia v2 e visual técnico (v0.4)
- `MotorSVG.jsx`: corte de um cilindro com cinemática biela-manivela simplificada; usado em Anatomia, Laboratório e Dashboard.
- Anatomia: modos Corte completo, Fluxos internos e Conjunto móvel; animação PMS/PMI (0x, 0,5x, 1x); hover com linha guia; seleção com peças relacionadas em azul (ou âmbar, em contatos lubrificados); painel em abas (visão geral, engenharia e materiais, conexões, falhas); modo desafio.
- Laboratório: mesmo desenho do corte, com câmera lenta, passo a passo e etapas coloridas.
- Simuladores: sliders com trilha preenchida, ajuste fino e presets didáticos.
- Diagnóstico aceita `#/diagnostico/<id>` para abrir um cenário direto.
- Paleta: vermelho (ativo e combustão), azul (arrefecimento e admissão), âmbar (lubrificação e compressão). Números usam `tabular-nums`.

## Anatomia v3 (v0.5)
- Três modos de exploração: Corte do cilindro (com Corte completo, Fluxos internos, Conjunto móvel, animação com PMS/PMI e fase do ciclo, modo desafio), Vista de cima (cofre com 7 conjuntos e fluxos opcionais) e Modelo 3D (4 cilindros, câmera orbital, raio-X, ângulo de 0° a 720°).
- Novos arquivos: `MotorCofreSVG.jsx`, `Motor3D.jsx` (carregado sob demanda), `DetalheConjunto.jsx`, `Dica.jsx`, `data/cofre.js`.
- Dependência nova: `three` (modelo 3D, sem React Three Fiber). Há aviso amigável se o navegador não suportar WebGL.
- Dicas de orientação nas páginas Anatomia, Laboratório, Simuladores e Diagnóstico.

## Fluxos animados e vistas mais claras (v0.6)
- `Fluxo.jsx`: partículas que percorrem o caminho no sentido do fluxo, com seta indicando a direção. Com "reduzir movimento" no sistema, viram pontilhado estático.
- Corte do cilindro: modo Fluxos com ar (azul-claro), água (azul), óleo (âmbar), combustível e jato do injetor (âmbar), combustão (vermelho) e gases (cinza). Durante a animação do ciclo, ar, jato e escape aparecem só enquanto as válvulas estão abertas.
- Estrutura fixa com textura hachurada e contorno escuro; peças móveis claras. O virabrequim passou a ser um único grupo clicável.
- Rótulos com fundo próprio (legíveis no hover e no foco, mesmo sem "Mostrar rótulos"); HUD com barra lateral de curso PMS a PMI e indicador de fase.
- Vista de cima redesenhada com mais detalhes e fluxos animados.

## Simuladores v2 (v0.7)
- Torque, potência e RPM: tacômetro ilustrativo, gráfico torque × giro (a área do retângulo representa a potência, com curva de mesma potência e ajuste por toque ou arraste), barra de esforço, 5 cenários prontos e leitura "O que está acontecendo agora".
- Mistura ar-combustível: seletor Gasolina (ref. ~14,7:1) e Etanol (ref. ~9,0:1) que preserva o lambda ao trocar, régua com zonas rica, estequiométrica e pobre, esquema animado de ar e combustível com chama e fuligem, e explicação do lambda.
- Atalhos para aulas (quando existem), glossário, anatomia e diagnóstico. Valores com vírgula decimal (`utils/formatar.js`). Cálculos ilustrativos e simplificados.
