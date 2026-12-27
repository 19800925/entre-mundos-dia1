/* Biblioteca da Alma: os percursos. Sem "dias" = ainda em preparação.
   O "Recuperar a calma" usa o conteúdo que já existe em data/caminhos.js. */
const PERCURSOS = [
  { id: 'calma', nome: 'Recuperar a calma', duracao: 7, simbolo: 'simbolo-calma.webp',
    escolha: 'Preciso de calma.',
    descricao: 'Sete passos para abrandar e voltar a ouvir-te.',
    objetivo: 'Abrandar, respirar, reconhecer o que sentes e encontrar tranquilidade.' },
  { id: 'gostar', nome: 'Aprender a gostar de mim', duracao: 7, simbolo: 'simbolo-gostar.webp',
    escolha: 'Quero gostar mais de mim.',
    descricao: 'Sete encontros contigo, sem teres de ser outra pessoa.',
    objetivo: 'Explorar a autoestima, a aceitação, a confiança e a relação contigo.',
    final: 'Não precisas de sair daqui transformado. Basta levares contigo algo que antes não conseguias ver.',
    resumo: 'Reparaste no teu olhar sobre ti, ouviste a tua voz interior, fizeste espaço para o que é imperfeito, reconheceste capacidades, cuidaste dos teus limites e escolheste um gesto para continuar.',
    dias: [
      { titulo: 'O primeiro olhar',
        mensagem: 'Antes de gostares de ti, basta que te vejas. Hoje não tens de melhorar nada.',
        reflexao: 'Passamos muito tempo a olhar para nós como quem procura defeitos. Há outra forma de olhar: a de quem quer conhecer. Começa devagar, sem nota e sem sentença.',
        pergunta: 'Quando pensas em ti, qual é a primeira coisa que te vem à cabeça? Essa ideia é mesmo tua?',
        exercicio: 'Olha-te ao espelho durante alguns instantes. Diz o teu nome e uma coisa que vês sem a julgar. Se for desconfortável, para quando quiseres.',
        pausa: ['respiracao'],
        fecho: 'Hoje olhaste para ti com atenção. É por aí que se começa.' },
      { titulo: 'A voz cá dentro',
        mensagem: 'A forma como falas contigo torna-se a casa onde vives. Repara no tom dessa casa.',
        reflexao: 'Há uma voz que comenta tudo o que fazes. Às vezes repete palavras antigas, ouvidas há muito tempo. Reconhecê-la permite-te perguntar se ainda a queres seguir.',
        pergunta: 'Que frase repetes a ti quando algo corre mal? De quem te parece ser essa voz?',
        exercicio: 'Escreve num papel essa frase. Por baixo, escreve-a como a dirias a alguém de quem gostas. Lê a segunda em voz baixa.',
        pausa: ['silencio', 120],
        fecho: 'Não precisas de calar a voz dura hoje. Já lhe deste companhia.' },
      { titulo: 'Também isto sou eu',
        mensagem: 'Aceitar não é desistir de crescer. É deixar de lutar contra quem começa a caminhar.',
        reflexao: 'Há partes de ti que mostras com facilidade e outras que escondes. As escondidas não são um erro. Muitas nasceram para te proteger e pedem apenas um lugar.',
        pergunta: 'Que parte de ti tens mais dificuldade em aceitar? O que tem ela tentado fazer por ti?',
        exercicio: 'Pousa a mão no peito e diz devagar: «Também isto faz parte de mim.» Repete três vezes, ou apenas uma, se for o que consegues.',
        pausa: ['respiracao'],
        fecho: 'Deste lugar a algo que costumavas afastar. Isso pede coragem.' },
      { titulo: 'O que já consegui',
        mensagem: 'A confiança não nasce de nunca falhar. Nasce de te lembrares de que já atravessaste muito.',
        reflexao: 'Esquecemos depressa o que fizemos bem e guardamos durante anos o que correu mal. Hoje, inverte o peso da balança e recorda com provas.',
        pergunta: 'Que dificuldade já atravessaste? Que força tua apareceu nessa altura?',
        exercicio: 'Faz uma lista de três coisas que sabes fazer ou que superaste. Pequenas também contam: cozinhar, escutar, voltar a tentar.',
        pausa: ['silencio', 60],
        fecho: 'As provas estavam contigo. Agora estão à vista.' },
      { titulo: 'Onde eu acabo',
        mensagem: 'Um limite dito com calma é uma forma de cuidado, por ti e por quem está contigo.',
        reflexao: 'Dizer sempre que sim pode parecer bondade e acabar em cansaço. Os teus limites mostram onde precisas de espaço para continuar a dar sem te perderes.',
        pergunta: 'A que dizes sim quando gostavas de dizer não? O que receias que aconteça?',
        exercicio: 'Prepara uma frase curta para um pedido que costumas aceitar contrariado, como «Deixa-me pensar e já te respondo.» Usa-a só quando te sentires em segurança.',
        pausa: ['respiracao'],
        fecho: 'Reconhecer um limite já é começar a respeitá-lo.' },
      { titulo: 'Cuidar de mim',
        mensagem: 'Não tens de merecer o teu próprio cuidado. Ele pode vir antes de tudo estar feito.',
        reflexao: 'Tratamos o descanso e o prazer como prémios no fim da lista. A lista raramente acaba. Um gesto pequeno, hoje, lembra-te de que também contas.',
        pergunta: 'O que te faz sentir bem e tens deixado para depois?',
        exercicio: 'Oferece-te quinze minutos para isso: um banho sem pressa, uma caminhada, uma música, um chá. Sem telemóvel, se puderes.',
        pausa: ['silencio', 300],
        fecho: 'Trataste-te como alguém que importa. Importas.' },
      { titulo: 'Seguir comigo',
        mensagem: 'Gostar de ti não é um lugar onde se chega. É a companhia que escolhes fazer-te, dia após dia.',
        reflexao: 'Haverá dias fáceis e dias em que a voz antiga regressa. Isso não apaga o que viste. Podes sempre voltar ao primeiro olhar.',
        pergunta: 'Que promessa gentil, e possível, queres fazer a ti?',
        exercicio: 'Escreve essa promessa numa frase e guarda-a num sítio onde a vejas. Escolhe um dia do próximo mês para a voltares a ler.',
        pausa: ['silencio', 120],
        fecho: 'Chegaste ao fim destes sete dias. Levas-te contigo.' },
    ] },
  { id: 'deixar', nome: 'Aprender a deixar ir', duracao: 7, simbolo: 'simbolo-deixar.webp',
    escolha: 'Preciso de deixar algo para trás.',
    descricao: 'Abrir a mão, devagar, ao que já cumpriu o seu tempo.',
    objetivo: 'Refletir sobre mudanças, desapego, ciclos que terminam e o que não controlas.',
    final: "Há coisas que se deixam de uma vez e outras um bocadinho de cada vez. Qualquer das formas é caminho.",
    resumo: "Deste nome ao que pesa, separaste o que controlas do que não controlas, agradeceste o que houve e abriste espaço para o que vem.",
    dias: [
      {"titulo": "O que trago comigo", "mensagem": "Antes de largar, é preciso saber o que se tem nas mãos.", "reflexao": "Carregamos conversas antigas, expectativas e versões de nós que já não existem. Hoje não precisas de largar nada. Basta olhar.", "pergunta": "O que sentes que ainda carregas e já te pesa?", "exercicio": "Desenha um saco numa folha e escreve lá dentro o que te pesa. Não precisas de resolver nenhuma coisa.", "pausa": ["silencio", 120], "fecho": "Saber o que pesa já alivia um pouco os ombros."},
      {"titulo": "Porque seguro", "mensagem": "O que seguramos com força costuma estar a proteger alguma coisa.", "reflexao": "Às vezes agarramos uma mágoa para não esquecer, ou um plano para não admitir que mudou. Há uma razão no teu gesto, e merece ser ouvida.", "pergunta": "O que receias perder se largares isso?", "exercicio": "Fecha a mão com força durante alguns segundos e abre-a devagar. Repara na diferença. Repete três vezes.", "pausa": ["respiracao"], "fecho": "Compreender porque seguras é uma forma de afrouxar."},
      {"titulo": "O que não mando", "mensagem": "Há marés que não obedecem. Podes escolher como estás na margem.", "reflexao": "Muito cansaço vem de tentar mudar o passado, o que os outros pensam ou o que ainda não aconteceu. Nada disso cabe inteiro nas tuas mãos.", "pergunta": "Que situação continuas a tentar controlar sem conseguir?", "exercicio": "Divide uma folha em duas colunas: «depende de mim» e «não depende». Escolhe um só gesto da primeira.", "pausa": ["silencio", 120], "fecho": "Devolveste ao mundo o que era do mundo."},
      {"titulo": "O que ficou por dizer", "mensagem": "Nem tudo o que sentes precisa de chegar a alguém para sair de ti.", "reflexao": "Palavras guardadas continuam a ensaiar-se por dentro. Escrevê-las, sem as enviar, pode dar-lhes um fim.", "pergunta": "O que gostarias de ter dito e ainda não disseste?", "exercicio": "Escreve uma carta que não vais enviar. Depois guarda-a ou rasga-a, como preferires. Para se ficar demasiado pesado.", "pausa": ["silencio", 60], "fecho": "Disseste-o. Desta vez, houve quem ouvisse: tu."},
      {"titulo": "Agradecer e fechar", "mensagem": "Uma coisa pode ter sido importante e já ter terminado.", "reflexao": "Deixar ir não apaga o que se viveu. Podes guardar o que aprendeste e pousar o resto, sem transformar a história num erro.", "pergunta": "O que te deu aquilo que agora termina?", "exercicio": "Escreve três coisas que levas dessa fase. Lê-as e diz em voz baixa: «Obrigado pelo que foi.»", "pausa": ["respiracao"], "fecho": "Fechar com gratidão deixa a porta leve."},
      {"titulo": "O espaço vazio", "mensagem": "O vazio depois de largar não é uma falta. É lugar.", "reflexao": "Quando algo sai, apetece preencher depressa. Ficar um momento sem resposta permite que apareça o que de facto queres.", "pergunta": "O que poderá caber na tua vida com este espaço?", "exercicio": "Liberta um pequeno espaço concreto: uma gaveta, uma pasta do telemóvel ou uma hora da semana.", "pausa": ["silencio", 300], "fecho": "Abriste lugar. Não tens de o ocupar já."},
      {"titulo": "De mãos abertas", "mensagem": "Mãos abertas também recebem.", "reflexao": "É natural que o que deixaste volte à memória. Não significa que falhaste. Podes reconhecê-lo e voltar a abrir a mão.", "pergunta": "Que gesto te vai ajudar quando a vontade de agarrar regressar?", "exercicio": "Escolhe um gesto simples, como abrir a mão e respirar uma vez, e combina contigo que será o teu sinal.", "pausa": ["respiracao"], "fecho": "Chegaste aqui mais leve do que partiste, ou pelo menos mais atento. Ambos contam."},
    ] },
  { id: 'proposito', nome: 'Encontrar o meu propósito', duracao: 14, simbolo: 'simbolo-proposito.webp',
    escolha: 'Quero encontrar direção.',
    descricao: 'Catorze dias para escutar o que te orienta.',
    objetivo: 'Explorar valores, desejos, identidade, objetivos e sentido de direção.',
    final: "O propósito raramente é uma grande resposta. Muitas vezes é a próxima coisa verdadeira que fazes.",
    resumo: "Olhaste para o que te dá vida, os teus valores, os teus talentos e os teus sonhos, e transformaste-os num primeiro passo possível.",
    dias: [
      {"titulo": "Onde estou", "mensagem": "Para encontrar direção, começa pelo chão que pisas.", "reflexao": "Procurar sentido não exige saber já para onde vais. Um retrato honesto do presente é o primeiro mapa.", "pergunta": "Como descreverias este momento da tua vida?", "exercicio": "Escolhe uma palavra para o trabalho, uma para as relações, uma para o corpo e uma para o tempo livre.", "pausa": ["silencio", 120], "fecho": "Sabes um pouco melhor de onde partes."},
      {"titulo": "O que me acende", "mensagem": "Repara no que te faz esquecer as horas.", "reflexao": "O interesse deixa pistas discretas: temas a que voltas, coisas que fazes sem te pedirem, conversas que te despertam.", "pergunta": "Em que momentos recentes sentiste mais vida em ti?", "exercicio": "Anota três momentos desta semana ou do último mês em que te sentiste presente. Procura o que têm em comum.", "pausa": ["respiracao"], "fecho": "Há uma centelha nas tuas respostas. Guarda-a."},
      {"titulo": "O que me apaga", "mensagem": "Saber o que te esvazia também aponta caminho.", "reflexao": "Nem tudo o que cansa está errado. Mas há cansaços que se repetem e que falam de algo desalinhado.", "pergunta": "O que te deixa sem energia, mesmo quando corre bem?", "exercicio": "Escolhe uma dessas coisas e pensa numa forma pequena de a reduzir, dividir ou tornar mais leve.", "pausa": ["silencio", 60], "fecho": "Ouvir o cansaço é uma forma de orientação."},
      {"titulo": "Quem eu era em criança", "mensagem": "A criança que foste conhecia alguns segredos sobre ti.", "reflexao": "Antes das obrigações, havia brincadeiras escolhidas sem motivo. Não é preciso voltar atrás, só recordar o que gostavas de ser.", "pergunta": "Ao que brincavas, e o que isso dizia de ti?", "exercicio": "Recorda uma brincadeira ou um sonho antigo e faz hoje uma versão adulta, por dez minutos.", "pausa": ["silencio", 120], "fecho": "Reencontraste alguém que ainda anda contigo."},
      {"titulo": "Os meus valores", "mensagem": "Os valores são a bússola que continua a funcionar no nevoeiro.", "reflexao": "Liberdade, cuidado, verdade, criação, segurança: cada pessoa ordena-os à sua maneira. A ordem explica muitas escolhas.", "pergunta": "Quais são as três coisas de que não queres abdicar?", "exercicio": "Escreve dez valores, risca até ficarem três e, ao lado de cada um, um exemplo de como o vives.", "pausa": ["respiracao"], "fecho": "Deste nome ao teu norte."},
      {"titulo": "Perto e longe", "mensagem": "A distância entre o que valorizas e o que vives mostra onde começar.", "reflexao": "Não serve para te julgares. Quase todas as vidas têm um intervalo entre intenção e rotina.", "pergunta": "Qual dos teus valores tem tido menos espaço?", "exercicio": "Marca quinze minutos esta semana dedicados só a esse valor.", "pausa": ["silencio", 60], "fecho": "Um intervalo visto é um convite, não uma falha."},
      {"titulo": "Os meus talentos", "mensagem": "Aquilo que te é fácil pode ser precioso para alguém.", "reflexao": "Temos tendência a desvalorizar o que sai naturalmente. Os outros costumam ver melhor essas capacidades.", "pergunta": "Para que te procuram as pessoas?", "exercicio": "Pergunta a alguém de confiança uma qualidade que vê em ti. Se preferires, lembra um elogio que recebeste.", "pausa": ["respiracao"], "fecho": "Tens mais para oferecer do que costumas contar."},
      {"titulo": "A quem sirvo", "mensagem": "O sentido cresce quando o que fazes toca em alguém.", "reflexao": "Contribuir não precisa de ser grandioso. Escutar, ensinar, arranjar, cozinhar ou cuidar mudam dias concretos.", "pergunta": "A quem gostarias de fazer bem, e de que forma?", "exercicio": "Faz hoje um gesto útil e pequeno por alguém, sem anunciar.", "pausa": ["silencio", 120], "fecho": "O teu gesto chegou a algum lado."},
      {"titulo": "Sem medo", "mensagem": "O que escolherias se não tivesses de provar nada a ninguém?", "reflexao": "O receio de falhar encolhe os desejos antes de os dizermos. Aqui podes dizê-los por inteiro, sem te comprometeres.", "pergunta": "O que experimentarias se o erro não te assustasse?", "exercicio": "Escreve o teu dia ideal, do acordar ao deitar, com detalhes simples.", "pausa": ["silencio", 300], "fecho": "Deixaste o desejo falar. Ouve o que repetiu."},
      {"titulo": "As vozes dos outros", "mensagem": "Nem todos os teus objetivos nasceram em ti.", "reflexao": "Família, trabalho e redes oferecem modelos de sucesso. Alguns servem-te, outros só te cansam.", "pergunta": "Que objetivo persegues para agradar ou corresponder?", "exercicio": "Ao lado de cada objetivo teu, escreve «quero» ou «devo». Observa sem mudar nada hoje.", "pausa": ["respiracao"], "fecho": "Separaste a tua voz do coro."},
      {"titulo": "Três futuros", "mensagem": "Há mais do que uma vida boa possível para ti.", "reflexao": "Imaginar vários caminhos tira o peso de acertar no único. Cada um mostra algo que te importa.", "pergunta": "Daqui a três anos, que vidas diferentes te agradariam?", "exercicio": "Descreve três versões em poucas linhas e sublinha o que aparece em todas.", "pausa": ["silencio", 120], "fecho": "O que se repete merece a tua atenção."},
      {"titulo": "Uma direção", "mensagem": "Direção não é destino. Podes corrigi-la pelo caminho.", "reflexao": "Uma frase provisória ajuda a decidir. Não tem de ser bonita nem definitiva.", "pergunta": "Como completas: «Neste momento, quero caminhar para…»?", "exercicio": "Escreve a tua frase e coloca-a num sítio visível durante uma semana.", "pausa": ["silencio", 60], "fecho": "Tens uma direção, e liberdade para a ajustar."},
      {"titulo": "O primeiro passo", "mensagem": "O caminho começa num passo pequeno o bastante para ser dado.", "reflexao": "Planos grandes adiam-se. Um gesto de quinze minutos cria movimento e informação.", "pergunta": "Qual é o passo mais pequeno em direção ao que escreveste?", "exercicio": "Faz esse passo hoje, ou marca o dia e a hora exatos para o fazeres.", "pausa": ["respiracao"], "fecho": "Começaste. Era isto que faltava."},
      {"titulo": "Levar a bússola", "mensagem": "O sentido constrói-se enquanto andas.", "reflexao": "Haverá fases de dúvida e de mudança. Podes voltar aos teus valores e perguntar outra vez.", "pergunta": "O que descobriste nestes dias que não queres esquecer?", "exercicio": "Escreve uma carta curta para ti, a abrir daqui a três meses.", "pausa": ["silencio", 300], "fecho": "Não tens todas as respostas. Tens uma bússola."},
    ] },
  { id: 'conhecer', nome: 'Conhecer-me melhor', duracao: 14, simbolo: 'simbolo-conhecer.webp',
    escolha: 'Quero conhecer-me melhor.',
    descricao: 'Catorze janelas abertas para dentro.',
    objetivo: 'Explorar emoções, necessidades, hábitos, pensamentos e autoconhecimento.',
    final: "Conhecer-te não é fechar uma definição. É ganhar curiosidade por quem vais sendo.",
    resumo: "Observaste emoções, necessidades, hábitos e pensamentos, e reconheceste formas tuas de reagir, de pedir e de cuidar.",
    dias: [
      {"titulo": "O ponto de partida", "mensagem": "Tu não és um problema para resolver. És uma paisagem para conhecer.", "reflexao": "Durante estes dias vais observar, sem pressa de concluir. A curiosidade vê coisas que a crítica esconde.", "pergunta": "O que achas que já sabes bem sobre ti?", "exercicio": "Escreve cinco frases a começar por «Eu sou alguém que…».", "pausa": ["silencio", 120], "fecho": "Este é o primeiro esboço do teu mapa."},
      {"titulo": "Dar nome", "mensagem": "Uma emoção com nome fica um pouco mais fácil de acompanhar.", "reflexao": "Entre «bem» e «mal» há muitos tons: inquietação, alívio, ternura, frustração. Quanto mais preciso o nome, mais claro o pedido.", "pergunta": "Que emoção te visitou mais nos últimos dias?", "exercicio": "Para três vezes hoje e completa: «Agora sinto…». Usa uma palavra diferente de «bem» ou «mal».", "pausa": ["respiracao"], "fecho": "Começaste a falar a língua do que sentes."},
      {"titulo": "No corpo", "mensagem": "O corpo escreve antes de a cabeça ler.", "reflexao": "Um aperto, calor, pernas inquietas ou peso nos olhos são sinais. Aprender os teus ajuda-te a notar mais cedo.", "pergunta": "Como se manifesta no teu corpo uma preocupação? E uma alegria?", "exercicio": "Fecha os olhos e percorre o corpo dos pés à cabeça. Anota o que encontras, sem interpretar.", "pausa": ["silencio", 120], "fecho": "Escutaste um mensageiro fiel."},
      {"titulo": "O que me faz saltar", "mensagem": "As reações fortes costumam guardar uma história.", "reflexao": "Um comentário pequeno pode doer muito. Perceber o que toca permite escolher a resposta em vez de só reagir.", "pergunta": "Que situações te irritam ou magoam mais do que esperarias?", "exercicio": "Recorda uma, e separa em três linhas: o que aconteceu, o que pensaste, o que sentiste.", "pausa": ["respiracao"], "fecho": "Entre o que acontece e o que fazes há agora um pouco mais de espaço."},
      {"titulo": "O que preciso", "mensagem": "Por baixo de muitas queixas há uma necessidade à espera.", "reflexao": "Descanso, reconhecimento, companhia, silêncio, autonomia. Quando sabes o que precisas, podes procurá-lo ou pedi-lo.", "pergunta": "De que tens sentido mais falta?", "exercicio": "Escolhe uma necessidade e uma forma concreta de cuidar dela hoje.", "pausa": ["silencio", 60], "fecho": "Levaste a sério o que te faz falta."},
      {"titulo": "Pedir", "mensagem": "Os outros não adivinham. Dizer é um presente para ambos.", "reflexao": "Pedir pode parecer incómodo ou arriscado. Um pedido claro e gentil evita muitos silêncios pesados.", "pergunta": "O que te custa pedir, e porquê?", "exercicio": "Faz um pedido pequeno a alguém de confiança, começando por «Ajudava-me se…».", "pausa": ["respiracao"], "fecho": "A tua voz também tem lugar."},
      {"titulo": "Os meus automatismos", "mensagem": "Muito do teu dia acontece sem te consultar.", "reflexao": "Hábitos poupam energia, mas alguns já não te servem. Observar o que vem antes e depois mostra o que procuram.", "pergunta": "Que hábito repetes sem querer, e o que te dá no momento?", "exercicio": "Na próxima vez que surgir, para um instante antes e pergunta: «De que preciso agora?»", "pausa": ["silencio", 120], "fecho": "Acendeste uma luz num corredor conhecido."},
      {"titulo": "A história que conto", "mensagem": "Um pensamento é uma proposta, não uma sentença.", "reflexao": "A mente completa o que não sabe: «não gostam de mim», «vai correr mal». Às vezes acerta, muitas vezes não.", "pergunta": "Que pensamento repetes como se fosse certo?", "exercicio": "Escreve-o e, por baixo, o que o apoia, o que o contraria e outra explicação possível.", "pausa": ["silencio", 120], "fecho": "Ganhaste direito a uma segunda versão."},
      {"titulo": "As minhas máscaras", "mensagem": "Adaptar-te é natural. Perderes-te é que cansa.", "reflexao": "Mostramos lados diferentes em casa, no trabalho e entre amigos. Vale notar onde respiras e onde representas.", "pergunta": "Onde te sentes mais tu, e onde representas mais?", "exercicio": "Imagina alguém com quem não precisas de fingir. Escreve o que essa presença te permite.", "pausa": ["silencio", 300], "fecho": "Reconheceste o sabor de estar à vontade."},
      {"titulo": "Os outros em mim", "mensagem": "O que admiramos e o que nos irrita falam também de nós.", "reflexao": "Uma qualidade que invejas pode ser uma vontade tua. Um defeito que não suportas pode tocar num receio.", "pergunta": "Quem admiras, e que qualidade queres cultivar?", "exercicio": "Pratica hoje essa qualidade num gesto pequeno.", "pausa": ["respiracao"], "fecho": "Usaste o outro como janela."},
      {"titulo": "A minha história", "mensagem": "Foste moldado por dias que já passaram, mas não terminas neles.", "reflexao": "Há aprendizagens que te protegeram numa altura e hoje apertam. Podes escolher quais continuam.", "pergunta": "Que regra aprendida cedo ainda segues?", "exercicio": "Escreve essa regra e reescreve-a como gostarias que fosse agora. Se surgirem memórias difíceis, para e procura apoio.", "pausa": ["silencio", 60], "fecho": "Atualizaste uma página antiga."},
      {"titulo": "Forças", "mensagem": "Conhecer-te inclui ver o que há de bom, sem disfarçar.", "reflexao": "É fácil fazer a lista das falhas. A das forças pede mais atenção e é igualmente verdadeira.", "pergunta": "Que qualidade tua te ajudou recentemente?", "exercicio": "Escreve três forças e um momento real em que cada uma apareceu.", "pausa": ["silencio", 120], "fecho": "O retrato ficou mais completo."},
      {"titulo": "O meu cuidado", "mensagem": "Saber o que te faz bem é um manual que só tu podes escrever.", "reflexao": "Nos dias pesados pensa-se pior. Ter a lista feita antes ajuda.", "pergunta": "O que costuma ajudar-te quando o dia pesa?", "exercicio": "Faz a tua lista de cuidado: uma pessoa, um lugar, um gesto e uma coisa a evitar.", "pausa": ["respiracao"], "fecho": "Deixaste uma lanterna para mais tarde."},
      {"titulo": "O retrato", "mensagem": "És mais do que qualquer frase sobre ti, e ainda bem.", "reflexao": "Volta ao primeiro esboço. Não para corrigir, mas para ver o que acrescentarias agora.", "pergunta": "O que te surpreendeu em ti ao longo destes catorze dias?", "exercicio": "Escreve de novo cinco frases «Eu sou alguém que…» e compara com as do primeiro dia.", "pausa": ["silencio", 300], "fecho": "Olhaste para dentro com paciência. Essa curiosidade fica contigo."},
    ] },
  { id: 'recomecar', nome: 'Recomeçar', duracao: 7, simbolo: 'simbolo-recomecar.webp',
    escolha: 'Preciso de recomeçar.',
    descricao: 'Sete passos para uma nova etapa.',
    objetivo: 'Trabalhar a motivação, a esperança e as novas oportunidades.',
    final: "Recomeçar não é apagar o caminho. É dar o próximo passo com o que aprendeste nele.",
    resumo: "Reconheceste o que ficou, recuperaste força, imaginaste uma nova etapa e escolheste os primeiros gestos.",
    dias: [
      {"titulo": "Aqui e agora", "mensagem": "Qualquer dia serve para começar, até um dia sem vontade.", "reflexao": "Um recomeço pede menos entusiasmo do que se pensa. Pede um lugar de partida honesto.", "pergunta": "O que te traz a vontade, ou a necessidade, de recomeçar?", "exercicio": "Abre uma janela, respira o ar de fora e diz: «Começo daqui.»", "pausa": ["respiracao"], "fecho": "Estás no ponto de partida, e isso basta."},
      {"titulo": "O que levo", "mensagem": "Não partes de mãos vazias.", "reflexao": "Mesmo o que correu mal deixou saber. Escolher o que levas evita começar do zero.", "pergunta": "Que aprendizagem queres levar para a nova etapa?", "exercicio": "Escreve três coisas que já sabes agora e não sabias há um ano.", "pausa": ["silencio", 120], "fecho": "Há bagagem que é apoio."},
      {"titulo": "Pequenas vitórias", "mensagem": "A motivação costuma chegar depois do primeiro gesto, não antes.", "reflexao": "Esperar pela vontade pode durar muito. Uma tarefa de cinco minutos abre caminho.", "pergunta": "Que coisa pequena tens adiado?", "exercicio": "Faz essa coisa durante cinco minutos. Podes parar quando o tempo acabar.", "pausa": ["silencio", 60], "fecho": "Moveste uma pedra. O resto parece menos pesado."},
      {"titulo": "A esperança", "mensagem": "A esperança pode ser discreta: basta deixar uma frincha aberta.", "reflexao": "Não é fingir que está tudo bem. É admitir que o amanhã ainda não está escrito.", "pergunta": "O que gostarias que voltasse a ser possível?", "exercicio": "Repara hoje em três sinais de vida à tua volta e anota-os.", "pausa": ["silencio", 120], "fecho": "Há luz a entrar, mesmo pouca."},
      {"titulo": "Portas", "mensagem": "Uma oportunidade raramente se anuncia. Muitas vezes é uma conversa.", "reflexao": "Novos começos costumam passar por pessoas, lugares ou aprendizagens diferentes.", "pergunta": "Que porta ainda não experimentaste?", "exercicio": "Contacta uma pessoa, pesquisa um curso ou visita um sítio novo. Escolhe só uma opção.", "pausa": ["respiracao"], "fecho": "Bateste a uma porta. Já é movimento."},
      {"titulo": "Uma nova rotina", "mensagem": "A vida nova mora nos dias comuns.", "reflexao": "Grandes decisões sustentam-se em hábitos pequenos, ligados a algo que já fazes.", "pergunta": "Que hábito simples apoiaria quem queres ser?", "exercicio": "Completa: «Depois de…, vou…». Experimenta hoje.", "pausa": ["silencio", 60], "fecho": "Plantaste algo que se rega todos os dias."},
      {"titulo": "A nova etapa", "mensagem": "Não precisas de ver a estrada inteira para continuar.", "reflexao": "Haverá avanços e pausas. Recomeçar outra vez, quando for preciso, também faz parte.", "pergunta": "Como queres tratar-te quando algo não correr como esperavas?", "exercicio": "Escreve uma frase de encorajamento para um dia difícil e guarda-a à mão.", "pausa": ["silencio", 300], "fecho": "Recomeçaste. E podes fazê-lo as vezes que precisares."},
    ] },
  {
    "id": "regresso",
    "nome": "Regresso a Mim",
    "duracao": 21,
    "simbolo": "simbolo-regresso.webp",
    "escolha": "Quero voltar a mim.",
    "descricao": "Três semanas para escutar, libertar e florescer.",
    "objetivo": "Perceber o que precisas, largar o que pesa e viver mais de acordo com o que és.",
    "semanas": [
      "SEMANA 1 · ESCUTAR",
      "SEMANA 2 · LIBERTAR",
      "SEMANA 3 · FLORESCER"
    ],
    "final": "O regresso não é um lugar onde se chega uma vez. É um caminho que já sabes fazer.",
    "resumo": "Durante três semanas escutaste o que sentes, largaste alguns pesos e escolheste o que queres ver florescer.",
    "dias": [
      {
        "titulo": "Chegar",
        "mensagem": "Antes de mudar alguma coisa, chega onde estás.",
        "reflexao": "Passamos dias inteiros um passo à frente de nós. Regressar começa por notar o momento presente.",
        "pergunta": "Como chegas hoje a este caminho?",
        "exercicio": "Escolhe uma palavra para o teu estado, como se fosse o tempo lá fora: nevoeiro, sol, vento. Aponta-a.",
        "pausa": [
          "respiracao"
        ],
        "fecho": "Chegaste. É o primeiro passo do regresso."
      },
      {
        "titulo": "A energia",
        "mensagem": "O teu dia deixa pistas sobre o que precisas.",
        "reflexao": "Há horas em que tudo flui e outras em que tudo pesa. Conhecê-las evita exigir o mesmo de ti a toda a hora.",
        "pergunta": "Em que momentos do dia te sentes com mais e com menos energia?",
        "exercicio": "Traça uma linha do teu dia, a subir e a descer conforme a energia, e marca o ponto mais alto.",
        "pausa": [
          "silencio",
          60
        ],
        "fecho": "Agora conheces melhor o teu ritmo."
      },
      {
        "titulo": "Os sentidos",
        "mensagem": "O corpo vive sempre no presente.",
        "reflexao": "Quando a cabeça anda longe, os sentidos trazem de volta sem esforço.",
        "pergunta": "Que sensação simples te faz bem e costuma passar despercebida?",
        "exercicio": "Faz uma refeição ou uma bebida sem ecrãs, atenta apenas ao sabor, ao cheiro e à temperatura.",
        "pausa": [
          "silencio",
          60
        ],
        "fecho": "Houve um momento inteiro que foi só teu."
      },
      {
        "titulo": "A música de dentro",
        "mensagem": "Há sons que dizem o que as palavras não dizem.",
        "reflexao": "A música que procuras sem pensar mostra muitas vezes o que se passa em ti.",
        "pergunta": "Que canção se parece contigo nesta fase, e porquê?",
        "exercicio": "Ouve essa canção do início ao fim, sem fazer mais nada.",
        "pausa": [
          "silencio",
          120
        ],
        "fecho": "Deste som ao que sentes."
      },
      {
        "titulo": "O sim e o não",
        "mensagem": "O corpo costuma responder antes de ti.",
        "reflexao": "Perante um convite ou um pedido, há um aperto ou um alívio. Esse sinal merece atenção.",
        "pergunta": "A que disseste que sim ultimamente, querendo dizer que não?",
        "exercicio": "Antes de responder ao próximo pedido, conta até três e repara no que sentes no peito e na barriga.",
        "pausa": [
          "respiracao"
        ],
        "fecho": "Ouviste um sinal que é teu."
      },
      {
        "titulo": "O que falta",
        "mensagem": "Uma saudade pode apontar para uma necessidade.",
        "reflexao": "O que te faz falta nem sempre é uma coisa. Pode ser tempo, riso, companhia ou silêncio.",
        "pergunta": "De que tens saudades na tua própria vida?",
        "exercicio": "Escolhe uma dessas saudades e marca no calendário um momento para ela.",
        "pausa": [
          "silencio",
          120
        ],
        "fecho": "Deste lugar ao que te faz falta."
      },
      {
        "titulo": "Uma semana a escutar",
        "mensagem": "Escutar é uma forma de respeito.",
        "reflexao": "Sete dias de atenção mostram coisas que a pressa escondia.",
        "pergunta": "Que coisa aprendeste sobre ti nestes dias que não queres esquecer?",
        "exercicio": "Relê as tuas respostas desta semana e sublinha, na cabeça ou num papel, uma frase que te surpreendeu.",
        "pausa": [
          "silencio",
          120
        ],
        "fecho": "A primeira semana está completa. Já te ouves melhor."
      },
      {
        "titulo": "Os pesos pequenos",
        "mensagem": "Nem tudo o que pesa é grande.",
        "reflexao": "Pequenas pendências juntas ocupam muito espaço cá dentro.",
        "pergunta": "Que pequenas coisas por resolver te andam a ocupar a cabeça?",
        "exercicio": "Escolhe uma que demore menos de dez minutos e fecha-a hoje.",
        "pausa": [
          "silencio",
          60
        ],
        "fecho": "Um peso a menos."
      },
      {
        "titulo": "As comparações",
        "mensagem": "Cada vida tem o seu relógio.",
        "reflexao": "Comparamos o nosso dia inteiro com o melhor momento de outra pessoa. A balança nunca fica justa.",
        "pergunta": "Com quem te comparas mais, e o que revela isso sobre o que desejas?",
        "exercicio": "Passa o resto do dia sem abrir a rede ou o sítio onde mais te comparas.",
        "pausa": [
          "respiracao"
        ],
        "fecho": "Voltaste a olhar para o teu próprio caminho."
      },
      {
        "titulo": "Os «devia»",
        "mensagem": "Um «devia» pode ser uma ordem antiga.",
        "reflexao": "Muitas obrigações continuam connosco muito depois de fazerem sentido.",
        "pergunta": "Que «devia» te acompanha há demasiado tempo?",
        "exercicio": "Diz essa frase em voz alta começando por «Posso», em vez de «Devia». Repara no que muda.",
        "pausa": [
          "silencio",
          60
        ],
        "fecho": "Trocaste uma ordem por uma escolha."
      },
      {
        "titulo": "A necessidade de agradar",
        "mensagem": "A tua presença vale mais do que o teu desempenho.",
        "reflexao": "Querer que gostem de nós é humano. Cansa quando passa a mandar em tudo.",
        "pergunta": "Onde mostras uma versão de ti para não desiludir?",
        "exercicio": "Dá hoje uma opinião simples e verdadeira numa conversa sem grande risco, como a escolha de um filme ou de um prato.",
        "pausa": [
          "respiracao"
        ],
        "fecho": "A tua voz teve um pouco mais de espaço."
      },
      {
        "titulo": "O ressentimento",
        "mensagem": "Guardar uma mágoa também dá trabalho.",
        "reflexao": "Largar não é dizer que esteve certo. É deixar de carregar a cena todos os dias. Vai só até onde te sentires em segurança.",
        "pergunta": "Que mágoa pequena voltas a repetir por dentro?",
        "exercicio": "Sacode os braços, as mãos e os ombros durante um minuto, como quem sacode água, e deixa o corpo pousar.",
        "pausa": [
          "silencio",
          120
        ],
        "fecho": "O corpo largou um pouco. Chega por hoje."
      },
      {
        "titulo": "O ecrã",
        "mensagem": "O silêncio faz falta mais vezes do que parece.",
        "reflexao": "Enchemos cada intervalo com um ecrã. Alguns intervalos existem para respirar.",
        "pergunta": "O que procuras quando pegas no telemóvel sem motivo?",
        "exercicio": "Deixa o telemóvel noutra divisão durante trinta minutos.",
        "pausa": [
          "silencio",
          60
        ],
        "fecho": "Houve espaço entre ti e o ruído."
      },
      {
        "titulo": "Mais leve",
        "mensagem": "Largar é um gesto que se repete.",
        "reflexao": "Nesta semana olhaste para pesos diferentes. Alguns saem depressa, outros pedem tempo.",
        "pergunta": "O que te sentes capaz de deixar ficar para trás a partir de hoje?",
        "exercicio": "Arruma ou oferece um objeto que já pertence a uma fase que terminou.",
        "pausa": [
          "silencio",
          300
        ],
        "fecho": "A segunda semana está completa. Há mais espaço em ti."
      },
      {
        "titulo": "O que floresce",
        "mensagem": "Há coisas em ti prontas a crescer.",
        "reflexao": "Depois de largar, sobra espaço. Vale a pena escolher o que o ocupa.",
        "pergunta": "O que gostarias de ver crescer em ti?",
        "exercicio": "Planta, rega ou cuida de algo vivo, e deixa que te lembre dessa intenção.",
        "pausa": [
          "silencio",
          120
        ],
        "fecho": "Semeaste uma intenção."
      },
      {
        "titulo": "A curiosidade",
        "mensagem": "Aprender devolve movimento.",
        "reflexao": "A curiosidade não precisa de utilidade. Basta que te acorde.",
        "pergunta": "O que sempre quiseste experimentar e ainda não experimentaste?",
        "exercicio": "Dedica quinze minutos a descobrir como se começa essa experiência.",
        "pausa": [
          "respiracao"
        ],
        "fecho": "Abriste uma janela nova."
      },
      {
        "titulo": "A alegria",
        "mensagem": "A alegria também se pratica.",
        "reflexao": "Esperamos grandes ocasiões, mas ela mora muitas vezes em coisas pequenas e um pouco tolas.",
        "pergunta": "O que te faz rir sem precisar de razão?",
        "exercicio": "Dança uma música inteira como se ninguém fosse saber, ou mexe-te como te for confortável.",
        "pausa": [
          "silencio",
          60
        ],
        "fecho": "Houve leveza no teu dia."
      },
      {
        "titulo": "O teu espaço",
        "mensagem": "Um lugar cuidado convida-te a ficar.",
        "reflexao": "O que está à tua volta fala contigo todos os dias.",
        "pergunta": "Que canto da tua casa gostarias que dissesse quem és?",
        "exercicio": "Prepara um pequeno canto só teu com uma luz, um objeto querido e um lugar para te sentares.",
        "pausa": [
          "silencio",
          120
        ],
        "fecho": "Agora há um lugar que te espera."
      },
      {
        "titulo": "A tua gente",
        "mensagem": "Algumas pessoas lembram-te de quem és.",
        "reflexao": "Há companhias depois das quais te sentes maior por dentro.",
        "pergunta": "Com quem te sentes mais tu?",
        "exercicio": "Propõe a essa pessoa um encontro, um passeio ou uma chamada com data marcada.",
        "pausa": [
          "respiracao"
        ],
        "fecho": "Aproximaste-te do que te faz bem."
      },
      {
        "titulo": "O teu ritual",
        "mensagem": "Um gesto repetido torna-se casa.",
        "reflexao": "Três minutos todos os dias sustentam mais do que uma grande promessa.",
        "pergunta": "Que pequeno ritual queres levar destes dias?",
        "exercicio": "Faz hoje o teu ritual pela primeira vez e decide a que hora o vais repetir.",
        "pausa": [
          "silencio",
          300
        ],
        "fecho": "Tens um caminho de volta para qualquer dia."
      },
      {
        "titulo": "Regresso",
        "mensagem": "Voltaste a ti. Podes voltar sempre.",
        "reflexao": "Vinte e um dias não te transformam noutra pessoa. Aproximam-te de quem já eras.",
        "pergunta": "Quem és tu quando te permites ser?",
        "exercicio": "Grava uma mensagem de voz para ti, com aquilo que queres lembrar, e guarda-a no telemóvel.",
        "pausa": [
          "silencio",
          300
        ],
        "fecho": "O caminho termina aqui. O regresso continua contigo."
      }
    ]
  },
];
