const caminhoCalma = [
  { titulo: 'Parar',
    mensagem: 'A calma não se exige. Começa quando deixas de correr por um instante e reparas onde estás.',
    pergunta: 'O que tem ocupado mais espaço na tua cabeça?',
    pratica: 'Faz os três ciclos de respiração, sem tentar fazê-los na perfeição.', tipo: 'respiracao' },
  { titulo: 'O corpo',
    mensagem: 'O corpo costuma notar a agitação antes de tu lhe dares nome. Hoje, escuta-o sem o corrigir.',
    pergunta: 'Onde sentes a tensão no corpo, e o que te pede esse lugar?',
    pratica: 'Um minuto de silêncio. Solta os ombros, o maxilar e as mãos.', tipo: 'silencio', seg: 60 },
  { titulo: 'O que é meu',
    mensagem: 'Há coisas que dependem de ti e outras que não. Separar as duas já alivia o peso.',
    pergunta: 'Do que te preocupa hoje, o que depende de ti e o que não depende?',
    pratica: 'Escolhe uma coisa pequena que dependa de ti e faz apenas essa.' },
  { titulo: 'Menos ruído',
    mensagem: 'Nem tudo o que chama por ti precisa de resposta agora. Podes baixar o volume ao mundo.',
    pergunta: 'Que ruído podes reduzir esta semana?',
    pratica: 'Dois minutos de silêncio, com o telemóvel pousado e sem avisos.', tipo: 'silencio', seg: 120 },
  { titulo: 'Gentileza',
    mensagem: 'Uma voz dura dentro de ti também faz barulho. Experimenta falar contigo como falarias a alguém de quem gostas.',
    pergunta: 'O que dirias a uma pessoa amiga que estivesse a viver o que tu vives?',
    pratica: 'Respira os três ciclos e, no fim, lê em voz baixa o que escreveste.', tipo: 'respiracao' },
  { titulo: 'Um lugar seguro',
    mensagem: 'A calma também se guarda em lugares, pessoas e gestos a que podes voltar.',
    pergunta: 'Onde, ou com quem, te sentes em paz? Descreve um momento concreto.',
    pratica: 'Cinco minutos de silêncio, a lembrar esse momento com os sentidos.', tipo: 'silencio', seg: 300 },
  { titulo: 'Levar contigo',
    mensagem: 'Chegaste ao sétimo dia. A calma não tem de ficar para sempre: agora conheces caminhos para regressar.',
    pergunta: 'Qual foi o gesto destes dias que queres continuar a fazer?',
    pratica: 'Escolhe quando vais repetir esse gesto e aponta o momento.' },
];

/* Uma medalha por cada conquista (a última é a do caminho completo) */
const medalhasCalma = [
  ['A Primeira Pausa', 'Paraste quando era mais fácil continuar a correr.'],
  ['Escuta do Corpo', 'Deste atenção a quem te acompanha todos os dias.'],
  ['Balança Serena', 'Separaste o que é teu do que podes largar.'],
  ['Águas Calmas', 'Baixaste o volume ao mundo para te ouvires.'],
  ['Coração Gentil', 'Falaste contigo com a ternura que ofereces.'],
  ['Raízes', 'Encontraste um lugar a que podes regressar.'],
  ['Luz Contigo', 'Levas no bolso um gesto que acende a calma.'],
  ['Caminho da Calma', 'Sete passos, um caminho inteiro. Este olhar é teu.'],
];
const perguntaFinal = 'O que mudou em ti ao longo destes sete dias?';

/* Níveis 2 a 4: os textos só existem na app. Ficam os nomes das medalhas,
   para quem já as tinha ganho continuar a vê-las no histórico. */
const medalhasCalma2 = ['Águas Fundas', 'Farol', 'Céu Aberto', 'Guardião', 'Noite Estrelada', 'A Pausa Livre', 'Ponte', 'Mestre da Calma'].map((nome) => [nome]);
const medalhasCalma3 = ['Escuta Atenta', 'Outro Olhar', 'Entre Iguais', 'Espaço Aberto', 'Gesto de Cuidado', 'Mãos Leves', 'Porta Aberta', 'Coração Inteiro'].map((nome) => [nome]);
const medalhasCalma4 = ['Alvorada', 'Carta de Luz', 'Presença', 'Semente', 'Raiz do Mundo', 'Ouro Antigo', 'Chama Partilhada', 'Luz no Mundo'].map((nome) => [nome]);
