// Conteúdo completo das aulas já escritas. As demais aparecem como "em desenvolvimento".
export const conteudo = {
 'm1-a1': {
  objetivo: 'Entender, de forma geral, como a energia do combustível vira movimento nas rodas.',
  intro: 'Um automóvel é uma máquina que transforma energia (do combustível ou da bateria) em movimento. Na maioria dos carros atuais, o caminho é: energia química → calor → movimento do motor → rodas.',
  secoes: [
   { t: 'O caminho da energia', p: 'No motor a combustão, a mistura de ar e combustível queima dentro dos cilindros. A pressão gerada empurra os pistões, que giram o virabrequim (eixo principal do motor). Esse giro passa pela transmissão (câmbio) e chega às rodas.' },
   { t: 'Por que existe câmbio?', p: 'O motor só trabalha bem em certa faixa de rotação. O câmbio escolhe relações de marcha: marchas curtas dão mais força para arrancar; marchas longas permitem velocidade com o motor mais calmo.' },
   { t: 'E o resto do carro?', p: 'Além do motor, há sistemas de suspensão, freios, direção, arrefecimento e eletrônica. Todos trabalham juntos: um problema em um deles pode afetar os outros.' },
  ],
  pratica: 'Ao pisar no acelerador, a ECU (computador do motor) recebe a posição do pedal e ajusta ar e combustível. Mais mistura queimada por ciclo significa mais força no virabrequim.',
  resumo: ['Carro = conversor de energia em movimento.', 'Pistões giram o virabrequim, que leva a força às rodas via câmbio.', 'Vários sistemas trabalham juntos.'],
  quiz: [
   { q: 'Qual peça recebe a força dos pistões e gira?', o: ['Virabrequim','Radiador','Vela'], c: 0, e: 'O virabrequim transforma o movimento linear dos pistões em rotação.' },
   { q: 'Para que serve o câmbio?', o: ['Resfriar o motor','Adequar força e velocidade às rodas','Filtrar o combustível'], c: 1, e: 'As relações de marcha equilibram força (arrancada) e velocidade.' },
  ]},
 'm1-a2': {
  objetivo: 'Reconhecer os principais sistemas de um veículo e a função de cada um.',
  intro: 'Um carro é dividido em sistemas, cada um com uma função específica. Conhecê-los facilita entender defeitos e manutenções.',
  secoes: [
   { t: 'Motor e transmissão', p: 'O motor gera a força. A transmissão (embreagem, câmbio, diferencial) leva essa força às rodas.' },
   { t: 'Sistemas auxiliares do motor', p: 'Alimentação (combustível), ignição (faísca), lubrificação (óleo), arrefecimento (temperatura) e escapamento (gases).' },
   { t: 'Chassi e segurança', p: 'Suspensão, direção, freios e pneus mantêm o carro estável e controlável.' },
   { t: 'Eletrônica', p: 'Sensores medem condições (temperatura, rotação, oxigênio) e a ECU decide ajustes. Falhas costumam gerar códigos de diagnóstico.' },
  ],
  pratica: 'Se o ponteiro de temperatura sobe, o sistema envolvido é o de arrefecimento. Já uma luz de injeção acesa aponta para a eletrônica e o controle do motor.',
  resumo: ['Cada sistema tem função própria.', 'Os sistemas dependem uns dos outros.', 'A eletrônica monitora e controla o conjunto.'],
  quiz: [
   { q: 'Qual sistema controla a temperatura do motor?', o: ['Arrefecimento','Ignição','Escapamento'], c: 0, e: 'O arrefecimento (radiador, bomba d\'água, fluido) mantém a temperatura adequada.' },
   { q: 'Quem lê os sensores e ajusta o motor?', o: ['Diferencial','ECU','Suspensão'], c: 1, e: 'A ECU é o computador que processa os sensores e comanda atuadores.' },
  ]},
}

// Fontes de referência. O texto das aulas foi reescrito em português; consulte as fontes para o original.
const F = {
  doe: { n: 'U.S. Department of Energy: Internal Combustion Engine Basics', u: 'https://www.energy.gov/cmei/vehicles/articles/internal-combustion-engine-basics' },
  afdc: { n: 'Alternative Fuels Data Center: Hybrid Electric Vehicles', u: 'https://afdc.energy.gov/vehicles/electric-basics-hev' },
  springer: { n: 'Wong e Tung (2016), Overview of automotive engine friction and reduction trends, revista Friction (CC BY 4.0)', u: 'https://link.springer.com/article/10.1007/s40544-016-0107-9' },
  pdf: { n: 'Ministério do Trabalho e Habilidades da Etiópia (2022): Apply Automotive Mechanical System Fundamentals', u: 'https://library.dbpolytech.edu.et/Resource/Automotive/Apply%20Automotive%20Mechanical%20System%20Fundamentals%20.pdf' },
}
Object.assign(conteudo, {
 'm1-a3': { f: [F.doe, F.afdc],
  objetivo: 'Diferenciar motores a combustão, elétricos e híbridos e saber de onde vem a energia em cada um.',
  intro: 'O motor é a principal fonte de potência do veículo. O que muda entre os tipos é a origem da energia e como ela vira movimento.',
  secoes: [
   { t: 'Motor a combustão interna', p: 'A mistura de combustível e ar queima dentro do próprio motor. Os gases em expansão empurram o pistão, que gira o virabrequim e, pela transmissão, as rodas. Além de gasolina e diesel, esses motores podem usar combustíveis alternativos, como etanol, gás natural e biodiesel.' },
   { t: 'Motor elétrico', p: 'Usa energia guardada em baterias para girar as rodas, sem queimar combustível no veículo. Veremos esse tipo em detalhe no Módulo 8.' },
   { t: 'Híbridos', p: 'Combinam um motor a combustão com um ou mais motores elétricos e uma bateria. A ideia é juntar economia e baixa emissão com a potência e a autonomia de um carro convencional.' },
  ],
  pratica: 'Em um carro flex, o motor ciclo Otto aceita gasolina e etanol porque a ECU ajusta a injeção ao combustível que está no tanque.',
  resumo: ['Combustão interna: a queima acontece dentro do motor.', 'Elétrico: energia vem da bateria.', 'Híbrido: combina os dois.'],
  quiz: [
   { q: 'Onde ocorre a queima em um motor a combustão interna?', o: ['No radiador','Dentro do próprio motor','Na bateria'], c: 1, e: 'O nome "interna" vem justamente de a combustão acontecer dentro do cilindro.' },
   { q: 'O que caracteriza um veículo híbrido?', o: ['Só tem motor elétrico','Combina motor a combustão e motor elétrico','Usa dois motores a diesel'], c: 1, e: 'Um híbrido une um motor a combustão a um ou mais motores elétricos com bateria.' },
  ]},
 'm1-a4': { f: [F.pdf],
  objetivo: 'Calcular a cilindrada e entender diâmetro, curso, PMS e PMI.',
  intro: 'Cilindrada é o volume total deslocado pelos pistões. Por isso um motor "1.4" tem cerca de 1,4 litro.',
  secoes: [
   { t: 'Termos básicos', p: 'Diâmetro (bore) é o diâmetro interno do cilindro. Curso (stroke) é a distância percorrida pelo pistão entre o ponto mais baixo e o mais alto. O ponto mais alto é o PMS (ponto morto superior) e o mais baixo é o PMI (ponto morto inferior).' },
   { t: 'Volume deslocado', p: 'É o volume varrido pelo pistão entre o PMI e o PMS. Em um cilindro: π ÷ 4 × diâmetro² × curso. Para o motor todo, multiplique pelo número de cilindros.' },
   { t: 'Exemplo', p: 'Motor de 4 cilindros, diâmetro de 7,5 cm e curso de 8,0 cm. Cada cilindro desloca cerca de 353 cm³, e o motor, cerca de 1.414 cm³, ou 1,4 L.' },
  ],
  pratica: 'Motores com a mesma cilindrada podem ter proporções diferentes entre diâmetro e curso. Em geral, curso mais longo tende a favorecer o torque em rotações baixas, mas é só uma tendência.',
  resumo: ['Cilindrada = volume deslocado pelos pistões.', 'PMS e PMI são os extremos do curso.', 'π ÷ 4 × diâmetro² × curso × nº de cilindros.'],
  quiz: [
   { q: 'Como se chama o ponto mais alto do pistão?', o: ['PMI','PMS','Curso'], c: 1, e: 'PMS é o ponto morto superior.' },
   { q: 'Um motor de 4 cilindros com 400 cm³ por cilindro tem qual cilindrada?', o: ['1,0 L','1,6 L','4,0 L'], c: 1, e: '4 × 400 cm³ = 1.600 cm³, ou 1,6 L.' },
  ]},
 'm1-a5': { f: [F.pdf],
  objetivo: 'Relacionar torque, potência e rotação (RPM) e calcular a potência.',
  intro: 'Torque é a força de giro do motor, medida em N·m. RPM são as rotações por minuto do virabrequim. Potência é a rapidez com que o trabalho é realizado.',
  secoes: [
   { t: 'A relação entre eles', p: 'Com torque em N·m e rotação em RPM, a potência em kW é: torque × RPM ÷ 9550.' },
   { t: 'Exemplo', p: 'Com 200 N·m a 4.000 RPM: 200 × 4000 ÷ 9550 ≈ 83,8 kW. Em cavalos-vapor (cv), isso é cerca de 114 cv, pois 1 cv equivale a cerca de 0,7355 kW.' },
   { t: 'Cuidado', p: 'kW e cv são unidades diferentes. Além disso, em um motor real o torque muda conforme a rotação, formando uma curva própria.' },
  ],
  pratica: 'Torque alto em rotações baixas ajuda em arrancadas e subidas. Potência alta em rotações maiores ajuda a manter velocidades elevadas. Teste a fórmula na aba Simuladores.',
  resumo: ['Potência (kW) = torque (N·m) × RPM ÷ 9550.', 'kW e cv não são a mesma unidade.', 'O torque varia com a rotação.'],
  quiz: [
   { q: 'Qual é a unidade de torque usada na fórmula?', o: ['kW','N·m','cv'], c: 1, e: 'O torque é medido em newton-metro (N·m).' },
   { q: 'Mantendo o torque, o que acontece com a potência ao dobrar a rotação?', o: ['Dobra','Cai pela metade','Fica igual'], c: 0, e: 'Pela fórmula, a potência é proporcional à rotação. Na prática, o torque também muda com o RPM.' },
  ]},
 'm1-a6': { f: [F.pdf],
  objetivo: 'Entender o que é taxa de compressão e por que ela importa.',
  intro: 'A taxa de compressão é a razão entre o volume total do cilindro (pistão no PMI) e o volume morto (pistão no PMS).',
  secoes: [
   { t: 'Volume morto', p: 'É o espaço que sobra acima do pistão quando ele está no PMS, ou seja, a câmara de combustão.' },
   { t: 'Como calcular', p: '(volume deslocado + volume morto) ÷ volume morto. Com 350 cm³ deslocados e 35 cm³ de volume morto: (350 + 35) ÷ 35 = 11, ou seja, 11:1.' },
   { t: 'Por que importa', p: 'Taxas maiores tendem a melhorar a eficiência, mas a mistura mais comprimida fica mais sujeita à detonação, então o motor precisa de combustível adequado. Motores diesel dependem do calor da compressão para inflamar o combustível e por isso comprimem o ar mais do que os ciclo Otto.' },
  ],
  pratica: 'Por isso o manual do carro indica o combustível recomendado: ele está ligado ao projeto do motor.',
  resumo: ['Taxa = (deslocado + morto) ÷ morto.', 'Mais compressão tende a dar mais eficiência.', 'Exige combustível adequado.'],
  quiz: [
   { q: 'Volume deslocado de 400 cm³ e volume morto de 50 cm³. Qual é a taxa de compressão?', o: ['8:1','9:1','10:1'], c: 1, e: '(400 + 50) ÷ 50 = 9.' },
   { q: 'O que é o volume morto?', o: ['O volume do cárter','O espaço acima do pistão no PMS','O volume de óleo'], c: 1, e: 'É a câmara de combustão com o pistão no ponto mais alto.' },
  ]},
 'm1-a8': { f: [F.doe, F.pdf],
  objetivo: 'Comparar como os motores ciclo Otto e Diesel fornecem e inflamam o combustível.',
  intro: 'Há dois tipos principais em produção: ignição por faísca (gasolina e etanol) e ignição por compressão (diesel). A maioria é de quatro tempos: admissão, compressão, combustão e expansão, e escape.',
  secoes: [
   { t: 'Ciclo Otto', p: 'O combustível se mistura ao ar e entra no cilindro na admissão. O pistão comprime a mistura, a vela produz a faísca e a expansão dos gases empurra o pistão.' },
   { t: 'Diesel', p: 'Só ar entra no cilindro e é comprimido. O combustível é injetado em quantidade medida no ar quente e se inflama sem precisar de faísca.' },
   { t: 'Emissões e evolução', p: 'Segundo o Departamento de Energia dos EUA, em cerca de 30 anos as emissões de óxidos de nitrogênio e de material particulado dos motores a combustão caíram mais de 99%, para atender aos padrões da agência ambiental americana, com ganhos de desempenho e eficiência.' },
  ],
  pratica: 'No diesel, o calor da compressão faz o papel da faísca. Por isso o ajuste da injeção é tão importante.',
  resumo: ['Otto: mistura aspirada + faísca.', 'Diesel: ar comprimido + injeção de combustível.', 'Ambos costumam ser de quatro tempos.'],
  quiz: [
   { q: 'O que entra no cilindro de um diesel na admissão?', o: ['Só ar','Ar e combustível já misturados','Só combustível'], c: 0, e: 'No diesel, o combustível só é injetado depois que o ar foi comprimido.' },
   { q: 'O que inflama o combustível no diesel?', o: ['A vela','O calor do ar comprimido','O alternador'], c: 1, e: 'A compressão aquece o ar a ponto de inflamar o combustível injetado.' },
  ]},
 'm6-a6': { f: [F.springer],
  objetivo: 'Entender por que o atrito reduz a eficiência do motor e onde ele se concentra.',
  intro: 'Atrito é a resistência ao deslizamento entre superfícies em contato. Parte da energia da combustão é gasta vencendo atrito em vez de virar movimento útil.',
  secoes: [
   { t: 'Onde está o atrito', p: 'Segundo uma revisão técnica publicada na revista Friction (2016), o conjunto do pistão (anéis, saia e pino) responde por cerca de metade do atrito do motor. O restante vem do virabrequim, das bielas, dos mancais do comando e das peças oscilantes do trem de válvulas.' },
   { t: 'Regimes de lubrificação', p: 'Nos mancais predomina a lubrificação hidrodinâmica, em que uma película de óleo separa as superfícies. No trem de válvulas, predominam a lubrificação mista e a limite, com mais contato entre as peças.' },
   { t: 'Como reduzir', p: 'A pesquisa avalia revestimentos, texturas de superfície, óleos de menor viscosidade e aditivos. Injeção direta, turbo e híbridos criam novas exigências para os óleos.' },
  ],
  pratica: 'Por isso o fabricante especifica a viscosidade e a classificação do óleo: seguir o manual ajuda a manter a lubrificação adequada.',
  resumo: ['O atrito consome energia e causa desgaste.', 'O conjunto do pistão concentra cerca de metade dele.', 'Óleo, materiais e superfícies reduzem o atrito.'],
  quiz: [
   { q: 'Qual conjunto concentra cerca de metade do atrito do motor?', o: ['Conjunto do pistão','Radiador','Filtro de ar'], c: 0, e: 'Anéis, saia e pino do pistão somam cerca de metade do atrito total.' },
   { q: 'Em qual regime uma película de óleo separa bem as superfícies?', o: ['Hidrodinâmica','Limite','Sem lubrificação'], c: 0, e: 'Na hidrodinâmica, a película de óleo evita o contato direto, como nos mancais.' },
  ]},
 'm8-a2': { f: [F.afdc],
  objetivo: 'Entender como funcionam os veículos híbridos (HEV) e seus principais tipos.',
  intro: 'Um híbrido combina um motor a combustão com um ou mais motores elétricos, que usam energia guardada em uma bateria.',
  secoes: [
   { t: 'Vantagens', p: 'O motor elétrico adicional permite usar um motor a combustão menor, e a bateria pode alimentar acessórios e reduzir o tempo de motor ligado parado. O resultado é mais economia sem perder desempenho.' },
   { t: 'Como recarrega', p: 'Um HEV comum não se liga à tomada. Ele recarrega a bateria com o motor a combustão e com a frenagem regenerativa, em que o motor elétrico funciona como gerador e guarda energia que seria perdida ao frear.' },
   { t: 'Leve ou completo', p: 'Os híbridos leves (mild) ajudam o motor e podem desligá-lo nas paradas, mas não andam só com eletricidade. Os completos têm bateria e motor elétrico maiores e rodam curtas distâncias, em baixa velocidade, só no elétrico.' },
   { t: 'Paralelo ou série', p: 'No paralelo, o tipo mais comum, motor a combustão e motor elétrico se ligam às rodas por acoplamento mecânico e ambos podem movê-las. No série, só o motor elétrico move as rodas, arranjo mais encontrado em híbridos plug-in.' },
  ],
  pratica: 'No trânsito de para e anda, há muitas frenagens, o que tende a dar mais chances de recuperar energia.',
  resumo: ['HEV = motor a combustão + motor elétrico + bateria.', 'Recarga por frenagem regenerativa e pelo motor a combustão.', 'Leve, completo, paralelo e série são classificações diferentes.'],
  quiz: [
   { q: 'Como um HEV comum recarrega a bateria?', o: ['Na tomada','Frenagem regenerativa e motor a combustão','Painel solar'], c: 1, e: 'O HEV comum não liga na tomada: usa a frenagem regenerativa e o próprio motor.' },
   { q: 'Qual híbrido não consegue andar apenas com eletricidade?', o: ['Híbrido leve (mild)','Híbrido completo','Elétrico puro'], c: 0, e: 'O híbrido leve ajuda o motor, mas não move o carro só com o elétrico.' },
  ]},
 'm1-a4': { f: [F.doe, F.pdf],
  objetivo: 'Entender o que é cilindrada (volume deslocado) e como diâmetro, curso e número de cilindros definem o tamanho do motor.',
  intro: 'Quando falamos em um motor "1.0" ou "2.0", estamos falando da cilindrada total: o volume somado que todos os pistões deslocam ao ir do ponto morto inferior (PMI) ao ponto morto superior (PMS).',
  secoes: [
   { t: 'Como calcular', p: 'Cada cilindro é um tubo circular. Seu volume deslocado depende da área do círculo (diâmetro / bore) multiplicada pela distância percorrida pelo pistão (curso / stroke). Multiplicando pelo número de cilindros temos a cilindrada total em cm³ (1.000 cm³ = 1,0 litro).' },
   { t: 'Motor quadrado, subquadrado e superquadrado', p: 'Se diâmetro e curso são parecidos, o motor é "quadrado". Quando o diâmetro é maior que o curso (superquadrado), cabem válvulas maiores e o motor gira alto com facilidade. Quando o curso é maior (subquadrado), favorece torque em médias e baixas rotações.' },
  ],
  pratica: 'Use o simulador "Cilindrada e Compressão" na aba Simuladores para alterar diâmetro, curso e número de cilindros em tempo real.',
  resumo: ['1.000 cm³ equivalem a 1,0 litro.', 'Cilindrada unitária = área do cilindro × curso do pistão.', 'Relação diâmetro/curso influencia o comportamento em baixa ou alta rotação.'],
  quiz: [
   { q: 'Um motor de 4 cilindros com 500 cm³ por cilindro tem qual cilindrada total?', o: ['1,0 L','2,0 L','4,0 L'], c: 1, e: '4 × 500 cm³ = 2.000 cm³, ou 2,0 litros.' },
   { q: 'Qual característica favorece motores de alto giro?', o: ['Diâmetro maior que o curso (superquadrado)','Curso muito longo','Menos válvulas'], c: 0, e: 'Diâmetro maior reduz a velocidade média do pistão no mesmo RPM e permite válvulas maiores.' },
  ]},
 'm1-a6': { f: [F.doe, F.pdf],
  objetivo: 'Compreender o conceito de taxa de compressão e sua relação com eficiência térmica e combustível.',
  intro: 'A taxa de compressão compara o volume total do cilindro quando o pistão está embaixo (PMI) com o volume restante da câmara quando o pistão está no topo (PMS).',
  secoes: [
   { t: 'Por que comprimir mais?', p: 'Comprimir mais a mistura ar-combustível faz com que a expansão da queima aproveite melhor a energia térmica, aumentando eficiência e torque. Motores a gasolina/flex costumam operar entre 9,5:1 e 13:1.' },
   { t: 'Limite de detonação e Diesel', p: 'Se a taxa for alta demais para a octanagem do combustível, a mistura pode detonar antes da hora ("batida de pino"). Já o motor Diesel comprime apenas ar em taxas de 16:1 a 22:1 justamente para gerar autoignição.' },
  ],
  pratica: 'No simulador de Cilindrada e Compressão, diminua o volume da câmara (Vc) e observe como a taxa sobe rapidamente.',
  resumo: ['Taxa = (Vd + Vc) ÷ Vc.', 'Maior taxa aumenta eficiência, mas exige combustível compatível (octanagem).', 'Diesel usa taxas bem maiores que o ciclo Otto.'],
  quiz: [
   { q: 'O que acontece ao reduzir o volume da câmara de combustão no PMS?', o: ['A taxa de compressão diminui','A taxa de compressão aumenta','A cilindrada dobra'], c: 1, e: 'Com menos espaço sobrando no PMS, a mesma massa de ar é comprimida em um volume menor.' },
   { q: 'Por que motores turbo costumam ter taxa estática um pouco menor?', o: ['Para evitar detonação com o ar já pressurizado','Para gastar mais combustível','Porque não têm câmara'], c: 0, e: 'O turbo já empurra ar sob pressão para dentro; uma taxa estática moderada mantém a pressão final segura.' },
  ]},
 'm2-a7': { f: [F.doe, F.pdf],
  objetivo: 'Dominar os quatro tempos do motor a combustão interna e o papel das válvulas e do pistão em cada fase.',
  intro: 'Um ciclo completo de quatro tempos dura duas voltas completas do virabrequim (720°), enquanto o comando de válvulas dá apenas uma volta (360°).',
  secoes: [
   { t: '1. Admissão e 2. Compressão', p: 'Na admissão (0° a 180°), a válvula de admissão abre e o pistão desce puxando ar. Na compressão (180° a 360°), as duas válvulas fecham e o pistão sobe comprimindo e aquecendo a carga.' },
   { t: '3. Combustão e 4. Escape', p: 'Perto de 360°, a vela gera a faísca (ou o diesel é injetado), empurrando o pistão para baixo até 540° — único tempo que gera trabalho. De 540° a 720°, a válvula de escape abre e o pistão expulsa os gases.' },
  ],
  pratica: 'Abra o Laboratório Virtual ou o Modelo 3D Interno na Anatomia para ver os 4 cilindros executando fases defasadas (1-3-4-2).',
  resumo: ['Ciclo completo = 720° (2 voltas do virabrequim).', 'Apenas a combustão/expansão gera trabalho útil.', 'Comando gira na metade da rotação do virabrequim.'],
  quiz: [
   { q: 'Quantos graus o virabrequim gira para completar os quatro tempos em um cilindro?', o: ['360°','540°','720°'], c: 2, e: 'São duas voltas completas (2 × 360° = 720°) para admissão, compressão, combustão e escape.' },
   { q: 'Qual é o único tempo que gera trabalho mecânico positivo?', o: ['Admissão','Compressão','Combustão e expansão'], c: 2, e: 'Nos outros três tempos, o motor consome energia do volante e dos demais cilindros.' },
  ]},
 'm4-a3': { f: [F.doe],
  objetivo: 'Entender como o turbocompressor aproveita os gases de escape para aumentar a potência sem aumentar a cilindrada.',
  intro: 'Um motor aspirado depende apenas do vácuo criado pelo pistão para puxar ar. O turbocompressor força mais ar para dentro dos cilindros.',
  secoes: [
   { t: 'Turbina e compressor no mesmo eixo', p: 'Os gases quentes que saem pelo escapamento giram a roda da turbina a altíssimas rotações. Ligada pelo mesmo eixo, a roda compressora suga ar filtrado e o comprime na admissão.' },
   { t: 'Turbo lag e Wastegate', p: 'Em giros baixos, há pouco fluxo de escape para embalar a turbina (atraso conhecido como turbo lag). Quando a pressão atinge o limite seguro, a válvula wastegate abre e desvia parte dos gases.' },
  ],
  pratica: 'Teste a Simulação B no Laboratório Virtual variando RPM, carga e pressão alvo da wastegate.',
  resumo: ['Turbina (lado quente) aciona o compressor (lado frio).', 'Mais ar comprimido permite queimar mais combustível.', 'Wastegate limita a pressão máxima de boost.'],
  quiz: [
   { q: 'O que aciona a turbina do turbocompressor?', o: ['A correia dentada','Os gases quentes do escapamento','O motor de partida'], c: 1, e: 'A turbina aproveita a energia térmica e cinética dos gases de escape.' },
   { q: 'Para que serve a válvula wastegate?', o: ['Esfriar o óleo','Limitar a pressão máxima do turbo desviando gases da turbina','Injetar combustível'], c: 1, e: 'Ao atingir a pressão alvo, a wastegate desvia parte do escape para evitar sobrepressão.' },
  ]},
 'm4-a4': { f: [F.doe],
  objetivo: 'Compreender por que o intercooler é essencial em motores turbo e como a pressão (boost) afeta a densidade do ar.',
  intro: 'Ao comprimir o ar no turbo, sua temperatura sobe bastante — e ar quente é menos denso (tem menos oxigênio por volume) e favorece detonação.',
  secoes: [
   { t: 'O papel do Intercooler', p: 'O intercooler é um trocador de calor montado na frente do carro. O ar comprimido quente passa por seus dutos internos enquanto o ar externo resfria as aletas, baixando a temperatura antes de entrar no motor.' },
   { t: 'Pressão de turbo (bar / PSI)', p: 'Com ar mais frio e denso, cabe mais oxigênio no cilindro para a mesma pressão de boost, gerando mais potência com segurança térmica.' },
  ],
  pratica: 'Na Simulação B do Laboratório Virtual, desligue a opção "Intercooler ativo" e compare a temperatura de admissão e o ganho de massa de ar.',
  resumo: ['Comprimir o ar o aquece.', 'Intercooler resfria o ar comprimido, aumentando sua densidade.', 'Reduz risco de detonação e melhora rendimento.'],
  quiz: [
   { q: 'Por que resfriar o ar comprimido no intercooler gera mais potência?', o: ['Porque ar frio é mais denso e traz mais oxigênio','Porque o intercooler injeta gasolina','Porque reduz a cilindrada'], c: 0, e: 'Ar mais frio ocupa menos volume por molécula, colocando mais oxigênio no cilindro.' },
   { q: 'Onde o intercooler costuma ficar instalado?', o: ['Dentro do cárter','Na dianteira do carro, para receber ar externo','No tanque de combustível'], c: 1, e: 'Fica na frente do carro (geralmente abaixo/ao lado do radiador) para aproveitar o vento.' },
  ]},
})
conteudo['m1-a1'].f = [F.doe, F.pdf]
conteudo['m1-a2'].f = [F.pdf]
