// Dados de demonstração: futuramente podem vir de uma API/banco de dados.
const mk = (id, titulo, desc, nivel, aulas) => ({
  id, titulo, desc, nivel,
  aulas: aulas.split('|').map((t, i) => ({ id: `${id}-a${i + 1}`, titulo: t, nivel, min: 10 + (i % 3) * 5 })),
})
export const modulos = [
  mk('m1','Fundamentos automotivos','Como um carro funciona e os conceitos-base de motores.','Iniciante','Como um automóvel funciona|Principais sistemas de um veículo|Tipos de motores: combustão, elétricos e híbridos|Cilindrada e volume deslocado|Potência, torque e rotação (RPM)|Taxa de compressão|Combustão e energia|Motores ciclo Otto e Diesel'),
  mk('m2','Anatomia e funcionamento do motor','As peças do motor e como trabalham juntas.','Iniciante','Bloco do motor e cabeçote|Cárter|Pistões e anéis|Bielas e virabrequim|Comando e válvulas|Velas de ignição e injetores|Ciclo de quatro tempos|Motores de dois e quatro tempos'),
  mk('m3','Sistemas do motor','Alimentação, ignição, lubrificação, arrefecimento e eletrônica.','Intermediário','Alimentação de combustível|Injeção eletrônica|Sistema de ignição|Lubrificação|Arrefecimento|Admissão de ar e escapamento|Sensores e atuadores|ECU'),
  mk('m4','Desempenho, turbo e preparação','O que faz um motor render mais, e os limites disso.','Intermediário','O que determina o desempenho|Curva de torque e potência|Turbocompressor e supercharger|Intercooler e pressão de turbo|Mistura ar-combustível|Reprogramação de ECU e segurança'),
  mk('m5','Diagnóstico e manutenção','Raciocínio lógico para investigar falhas.','Intermediário','Manutenção preventiva e corretiva|Óleo, filtros, velas e bobinas|Leitura de códigos OBD-II|Falhas de combustão (misfire)|Superaquecimento|Perda de potência e consumo elevado'),
  mk('m6','Engenharia automotiva','Termodinâmica, materiais e projeto de motores.','Avançado','Noções de termodinâmica|Ciclos termodinâmicos|Eficiência térmica|Diâmetro e curso (bore e stroke)|Materiais e resistência|Atrito, desgaste e calor'),
  mk('m7','Transmissão e dinâmica veicular','Do motor às rodas: câmbio, tração, suspensão e freios.','Intermediário','Embreagem e câmbio manual|Câmbio automático|Relações de marcha e diferencial|Tração dianteira, traseira e integral|Suspensão e freios|Transferência de carga'),
  mk('m8','Tecnologias automotivas','Elétricos, híbridos e tendências da indústria.','Avançado','Motores elétricos|Veículos híbridos|Baterias|Frenagem regenerativa|Injeção direta e comando variável|Combustíveis alternativos e tendências'),
]
export const todasAulas = modulos.flatMap(m => m.aulas.map(a => ({ ...a, moduloId: m.id })))
