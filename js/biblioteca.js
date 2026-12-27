/* ══════════════════════════════════
   BIBLIOTECA DA ALMA (guardada só neste telemóvel)
══════════════════════════════════ */
(() => {
  const CHAVE = 'entreMundos.biblioteca.v1';
  const ESCRITA = 'entreMundos.escrita.v1';
  const $ = (id) => document.getElementById(id);
  const ecra = $('biblioteca');
  const pagina = $('percurso');
  let separador = 'descobrir';
  let sugerido = null;
  let vista = null;          /* { id, dia, volta, fim } */
  let regresso = null;       /* percurso a que voltar depois de uma prática */
  function definirRegresso(v) {
    regresso = v;
    document.body.classList.toggle('de-percurso', !!v);
    $('closeCycleBtn').textContent = v ? 'VOLTAR AO MEU DIA ✦' : 'FECHAR';
  }

  const hoje = () => new Date().toDateString();
  const data = (x) => new Date(x).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Os níveis seguintes da Calma aparecem em "Em curso" e "Concluídos" */
  const NIVEIS = [
    [2, 'Ir mais fundo em ti.', 'Foste fundo e voltaste com mais clareza.'],
    [3, 'Ser gentil contigo.', 'A gentileza também se aprende. Continua a praticá-la.'],
    [4, 'Viver com sentido.', 'A calma abriu espaço. Agora é teu para habitar.'],
  ].map(([n, objetivo, final]) => ({ id: `calma${n}`, nome: `Recuperar a calma · Nível ${n}`, duracao: 7, simbolo: `medalha${n}-8.webp`, objetivo, final }));
  const todosOsPercursos = () => [...PERCURSOS, ...NIVEIS];
  const percurso = (id) => todosOsPercursos().find((p) => p.id === id);

  const novo = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  };
  const botao = (texto, classe, fazer) => {
    const b = novo('button', classe, texto);
    b.addEventListener('click', fazer);
    return b;
  };

  /* Devolve null se não for possível ler, para nunca escrever por cima */
  function lerJSON(chave, inicial) {
    try {
      const v = JSON.parse(localStorage.getItem(chave) || 'null');
      return v === null ? inicial : v;
    } catch (e) { return null; }
  }
  function gravarJSON(chave, v) {
    try { localStorage.setItem(chave, JSON.stringify(v)); return true; }
    catch (e) { showToast('Não foi possível guardar'); return false; }
  }

  /* Estado de um percurso. O da Calma continua guardado onde sempre esteve */
  function estado(id) {
    if (/^calma\d?$/.test(id)) {
      const c = lerJSON(`entreMundos.caminho${id.slice(5)}.v1`, {}) || {};
      const feitos = c.feitos || [];
      return { inicio: c.inicio || feitos[0] || null, feitos, historico: c.historico || [], volta: 0 };
    }
    const todos = lerJSON(CHAVE, {}) || {};
    return { inicio: null, feitos: [], historico: [], volta: 0, ...todos[id] };
  }
  function mudar(id, alterar) {
    const todos = lerJSON(CHAVE, {});
    if (!todos) { showToast('Não foi possível ler os percursos'); return false; }
    const e = { inicio: null, feitos: [], historico: [], volta: 0, ...todos[id] };
    alterar(e);
    todos[id] = e;
    return gravarJSON(CHAVE, todos);
  }

  const completo = (p, e) => e.feitos.length >= p.duracao;
  const emCurso = (p, e) => !!e.inicio && !completo(p, e);
  const abreHoje = (e) => window.EM_TESTE_LIVRE || e.feitos[e.feitos.length - 1] !== hoje();

  function mostrar(el) {
    Router.abrir(el.id).scrollTop = 0;
  }

  /* ── Reflexões: ficam na Escrita da Alma, ligadas ao percurso e ao dia ── */
  const doDia = (t, id, dia, volta) => t.percurso === id && t.dia === dia && t.volta === volta;
  function reflexao(id, dia, volta) {
    const t = (lerJSON(ESCRITA, []) || []).find((x) => doDia(x, id, dia, volta));
    if (!t) return '';
    const inicio = `${percurso(id).dias[dia].pergunta}\n\n`;
    return t.texto.startsWith(inicio) ? t.texto.slice(inicio.length) : t.texto;
  }
  function guardarReflexao(id, dia, volta, resposta) {
    const textos = lerJSON(ESCRITA, []);
    if (!Array.isArray(textos)) return false;
    let t = textos.find((x) => doDia(x, id, dia, volta));
    const agora = Date.now();
    if (!t) {
      if (!resposta.trim()) return true;
      t = { id: `${agora}-${id}-${dia}-${volta}`, criado: agora, percurso: id, dia, volta };
      textos.push(t);
    }
    t.texto = `${percurso(id).dias[dia].pergunta}\n\n${resposta}`;
    t.alterado = agora;
    return gravarJSON(ESCRITA, textos);
  }

  /* ── A Biblioteca ── */
  function cartaoBase(p) {
    const c = novo('article', 'obra');
    const img = novo('img');
    img.src = p.simbolo;
    img.alt = '';
    c.append(img, novo('h2', '', p.nome));
    return c;
  }
  function barra(n, total) {
    const b = novo('div', 'barra');
    b.setAttribute('role', 'progressbar');
    b.setAttribute('aria-label', `${n} de ${total} dias concluídos`);
    const cheio = novo('span');
    cheio.style.width = `${(n / total) * 100}%`;
    b.append(cheio);
    return b;
  }

  function iniciar(p) {
    if (p.id !== 'calma' && !estado(p.id).inicio && !mudar(p.id, (e) => { e.inicio = hoje(); })) return;
    Router.ir(`#/caminhos/${p.id === 'calma' ? 'calma-atual' : p.id}`); /* a Calma abre no nível em que estás */
  }

  function descobrir(lista) {
    const escolher = novo('section', 'precisas');
    escolher.append(novo('h3', '', 'O QUE SENTES QUE PRECISAS NESTE MOMENTO?'));
    const opcoes = novo('div', 'opcoes');
    PERCURSOS.forEach((p) => {
      const b = botao(p.escolha, sugerido === p.id ? 'pill gold' : 'pill', () => {
        sugerido = p.id;
        desenhar();
        ecra.querySelector('.obra.sugerida').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      b.setAttribute('aria-pressed', sugerido === p.id);
      opcoes.append(b);
    });
    escolher.append(opcoes, novo('p', 'nota', 'É apenas uma sugestão, não um diagnóstico. Podes escolher qualquer percurso.'));
    lista.append(escolher);

    PERCURSOS.forEach((p) => {
      const c = cartaoBase(p);
      if (p.id === sugerido) {
        c.classList.add('sugerida');
        c.prepend(novo('p', 'selo', '✦ TALVEZ TE FAÇA SENTIDO'));
      }
      c.append(novo('p', 'duracao', `${p.duracao} DIAS`), novo('p', 'descricao', p.descricao), novo('p', 'objetivo', p.objetivo));
      const e = estado(p.id);
      if (p.id !== 'calma' && !p.dias) c.append(novo('p', 'breve', 'Em preparação'));
      else {
        /* a Calma só fica "vista" quando o último nível estiver concluído */
        const porSubir = p.id === 'calma' && completo(p, e) && !estado('calma4').historico.length;
        const rotulo = porSubir ? 'CONTINUAR' : completo(p, e) ? 'VER PERCURSO' : e.inicio ? 'CONTINUAR' : 'INICIAR PERCURSO';
        c.append(botao(rotulo, 'pill gold', () => iniciar(p)));
      }
      lista.append(c);
    });
    lista.append(novo('p', 'filosofia', '«Cada pessoa tem o seu caminho. Não precisas de chegar depressa. Só precisas de começar.»'),
      novo('p', 'nota', 'Um espaço de bem-estar. Não substitui acompanhamento psicológico ou médico. Para sempre que te sentires desconfortável.'));
  }

  function listaEmCurso(lista) {
    const abertos = todosOsPercursos().filter((p) => emCurso(p, estado(p.id)));
    if (!abertos.length) lista.append(novo('p', 'vazio', 'Ainda não começaste nenhum percurso. Quando quiseres, ele espera por ti.'));
    abertos.forEach((p) => {
      const e = estado(p.id);
      const n = e.feitos.length;
      const c = cartaoBase(p);
      c.append(novo('p', 'duracao', `DIA ${n + 1} DE ${p.duracao}`), barra(n, p.duracao),
        novo('p', 'objetivo', `${n} ${n === 1 ? 'dia concluído' : 'dias concluídos'} · começado a ${data(e.inicio)}`),
        botao('CONTINUAR', 'pill gold', () => Router.ir(`#/caminhos/${p.id}`)));
      lista.append(c);
    });
  }

  function listaConcluidos(lista) {
    let algum = false;
    todosOsPercursos().forEach((p) => {
      estado(p.id).historico.forEach((h) => {
        algum = true;
        const c = cartaoBase(p);
        c.append(novo('p', 'objetivo', `Concluído a ${data(h.fim)}`),
          botao('VER ENCERRAMENTO', 'pill', () => Router.ir(`#/caminhos/${p.id}/fim/${h.volta || 0}`)));
        lista.append(c);
      });
    });
    if (!algum) lista.append(novo('p', 'vazio', 'Os percursos que terminares ficam aqui, para poderes revisitá-los.'));
  }

  function desenhar() {
    const lista = $('bibliotecaLista');
    lista.textContent = '';
    document.querySelectorAll('[data-estante]').forEach((b) => {
      const ativo = b.dataset.estante === separador;
      b.classList.toggle('ativo', ativo);
      b.setAttribute('aria-pressed', ativo);
    });
    ({ descobrir, curso: listaEmCurso, concluidos: listaConcluidos })[separador](lista);
  }

  function biblioteca() {
    definirRegresso(null);
    mostrar(ecra);
    desenhar();
  }

  /* ── Um percurso ── */
  function abrir(id, volta, dia) {
    if (id.startsWith('calma')) {
      const nivel = id === 'calma-atual' ? undefined : Number(id.slice(5) || 1); /* "calma-atual" mantém o nível */
      document.dispatchEvent(new CustomEvent('abrir-calma', { detail: { nivel, dia } }));
      return;
    }
    const p = percurso(id);
    if (!p || !p.dias) { Router.ir('#/caminhos', { substituir: true }); return; }
    const e = estado(id);
    const v = volta ?? e.volta;
    const n = v === e.volta ? e.feitos.length : p.duracao;
    /* um dia ainda fechado não se abre pelo endereço */
    const limite = n < p.duracao && abreHoje(e) ? n : Math.max(n - 1, 0);
    vista = { id, volta: v, dia: dia >= 0 && dia <= limite ? dia : limite };
    mostrar(pagina);
    desenharDia();
  }

  function desenharDia() {
    const { id, dia, volta } = vista;
    const p = percurso(id);
    const e = estado(id);
    const atual = volta === e.volta;
    const n = atual ? e.feitos.length : p.duracao;
    const porFazer = atual && dia === n && dia < p.duracao;
    const d = p.dias[dia];
    pagina.textContent = '';
    pagina.append(botao('← BIBLIOTECA', 'paginas-link', () => Router.voltar('#/caminhos')),
      novo('header', 'section-header', p.nome.toUpperCase()));

    const passos = novo('div', 'passos-dias');
    p.dias.forEach((x, i) => {
      const b = botao(i < n ? '✦' : String(i + 1), '', () => {
        const volta2 = volta === estado(id).volta ? '' : `/volta/${volta}`;
        Router.ir(`#/caminhos/${id}/dia/${i + 1}${volta2}`, { substituir: true });
      });
      if (i === dia) b.classList.add('aberto');
      if (i < n) b.classList.add('feito');
      b.disabled = !(i < n || (atual && i === n && abreHoje(e)));
      b.setAttribute('aria-label', `Dia ${i + 1}: ${x.titulo}`);
      passos.append(b);
    });
    pagina.append(passos);
    if (atual && n < p.duracao && !abreHoje(e)) pagina.append(novo('p', 'nota', `O dia ${n + 1} abre amanhã. Sem pressa.`));
    if (window.EM_TESTE && atual && n < p.duracao) {
      pagina.append(botao(window.EM_TESTE_LIVRE ? 'TESTE: DIAS ABERTOS ✓' : 'TESTE: ABRIR O DIA SEGUINTE JÁ', 'paginas-link',
        () => { window.EM_TESTE_LIVRE = !window.EM_TESTE_LIVRE; desenharDia(); }));
    }

    const c = novo('article', 'folha-dia');
    const parte = (t) => c.append(novo('h3', '', t));
    if (p.semanas) c.append(novo('h3', '', p.semanas[Math.floor(dia / 7)]));
    c.append(novo('h2', '', `DIA ${dia + 1} · ${d.titulo.toUpperCase()}`));
    parte('MENSAGEM DO DIA'); c.append(novo('p', 'mensagem', d.mensagem));
    parte('REFLEXÃO'); c.append(novo('p', '', d.reflexao));
    parte('PERGUNTA INTERIOR'); c.append(novo('p', 'pergunta', d.pergunta));
    parte('EXERCÍCIO PRÁTICO'); c.append(novo('p', '', d.exercicio));

    const marcado = e.exercicio === dia;
    let concluir;
    const campo = novo('textarea');
    campo.id = 'percursoTexto';
    campo.rows = 6;
    campo.placeholder = 'Escreve à tua maneira…';
    campo.setAttribute('aria-label', 'A tua reflexão');
    campo.value = reflexao(id, dia, volta);
    const podeConcluir = () => campo.value.trim().length >= 3 && estado(id).exercicio === dia;
    const rever = () => { if (concluir) concluir.disabled = !podeConcluir(); };

    if (porFazer) {
      const feito = botao(marcado ? 'EXERCÍCIO FEITO ✓' : 'JÁ FIZ', marcado ? 'pill gold' : 'pill', () => {
        if (!mudar(id, (x) => { x.exercicio = dia; })) return;
        feito.textContent = 'EXERCÍCIO FEITO ✓';
        feito.classList.add('gold');
        rever();
      });
      c.append(feito);
    }

    if (porFazer) {
      parte('MOMENTO DE SILÊNCIO');
      const [tipo, seg] = d.pausa;
      c.append(novo('p', 'nota', 'Se te apetecer, faz uma pausa antes de escrever.'),
        botao(tipo === 'respiracao' ? 'IR RESPIRAR' : `SILÊNCIO · ${seg / 60} MIN`, 'pill', () => {
          definirRegresso({ id, volta, dia });
          if (seg) document.querySelector(`.preset[data-seconds="${seg}"]`).click();
          Router.ir(tipo === 'respiracao' ? '#/pausa/respirar' : '#/pausa/silencio');
        }));

      parte('ESCRITA DA ALMA');
      const aviso = novo('p', 'nota', campo.value ? 'Guardado neste telemóvel.' : '');
      campo.addEventListener('input', () => {
        aviso.textContent = guardarReflexao(id, dia, volta, campo.value) ? 'Guardado ✦' : 'Atenção: não foi possível guardar. Copia o teu texto.';
        rever();
      });
      c.append(campo, aviso);

    } else if (campo.value) {
      /* dia concluído: só para ler */
      parte('A TUA REFLEXÃO');
      c.append(novo('p', 'resposta', campo.value));
    }

    if (porFazer) {
      concluir = botao('CONCLUIR O DIA ✦', 'pill gold', () => concluirDia(p, dia));
      concluir.disabled = !podeConcluir();
      c.append(concluir, novo('p', 'nota', 'Para concluir, faz o exercício e escreve algumas palavras.'));
    } else if (dia < n) {
      c.append(novo('p', 'fecho', d.fecho));
      if (n >= p.duracao) c.append(botao('VER ENCERRAMENTO', 'pill', () => Router.ir(`#/caminhos/${id}/fim/${volta}`)));
    }
    pagina.append(c);
  }

  function concluirDia(p, dia) {
    const e = estado(p.id);
    if (e.feitos.length !== dia) return;
    const fim = dia + 1 === p.duracao;
    const ok = mudar(p.id, (x) => {
      x.feitos.push(hoje());
      delete x.exercicio;
      if (fim) x.historico.unshift({ inicio: x.inicio, fim: hoje(), volta: x.volta });
    });
    if (!ok) return;
    if (fim) { Router.ir(`#/caminhos/${p.id}/fim/${e.volta}`); return; }
    desenharDia();
    const festa = novo('div', 'festa');
    festa.setAttribute('role', 'dialog');
    festa.setAttribute('aria-label', 'Dia concluído');
    festa.append(novo('p', 'festa-titulo', `DIA ${dia + 1} CONCLUÍDO`), novo('p', 'festa-frase', p.dias[dia].fecho),
      botao('CONTINUAR', 'pill gold', () => festa.remove()));
    document.querySelector('.app-shell').append(festa);
  }

  /* ── Página de encerramento ── */
  function encerrar(id, volta, h) {
    const p = percurso(id);
    mostrar(pagina);
    pagina.textContent = '';
    const img = novo('img', 'fim-simbolo');
    img.src = p.simbolo;
    img.alt = '';
    pagina.append(botao('← BIBLIOTECA', 'paginas-link', () => Router.voltar('#/caminhos')), img,
      novo('header', 'section-header', p.nome.toUpperCase()),
      novo('p', 'fim-mensagem', `«${p.final || 'Sete passos, um caminho inteiro. Volta a ele sempre que precisares.'}»`));
    const c = novo('article', 'folha-dia');
    c.append(novo('p', '', p.resumo || p.objetivo),
      novo('p', 'mensagem', `${p.duracao} dias concluídos`));
    if (h) c.append(novo('p', 'nota', `De ${data(h.inicio)} a ${data(h.fim)}`));
    c.append(botao('REVER AS REFLEXÕES', 'pill', () => Router.ir(id.startsWith('calma') ? `#/caminhos/${id}` : `#/caminhos/${id}/dia/1/volta/${volta}`)),
      botao('REPETIR O PERCURSO', 'pill', () => repetir(p)),
      botao('REGRESSAR À BIBLIOTECA', 'pill gold', () => Router.ir('#/caminhos')));
    pagina.append(c);
  }

  function repetir(p) {
    /* A Calma tem o seu próprio botão de recomeçar */
    const ir = () => Router.ir(`#/caminhos/${p.id}`);
    if (p.id.startsWith('calma')) { ir(); $('caminhoRecomecar').click(); return; }
    const e = estado(p.id);
    if (!completo(p, e)) { ir(); return; }
    if (!confirm('Repetir desde o dia 1? As reflexões e o histórico ficam guardados.')) return;
    if (mudar(p.id, (x) => { x.volta += 1; x.feitos = []; x.inicio = hoje(); delete x.exercicio; })) ir();
  }

  document.querySelectorAll('[data-estante]').forEach((b) => b.addEventListener('click', () => {
    separador = b.dataset.estante;
    desenhar();
  }));

  /* CAMINHOS abre a Biblioteca, ou o percurso de onde se saiu para fazer uma pausa */
  $('caminhoBtn').addEventListener('click', () => {
    if (!regresso) { Router.ir('#/caminhos'); return; }
    const r = regresso;
    definirRegresso(null);
    if (r.id.startsWith('calma')) { Router.ir(`#/caminhos/${r.id}`); return; }
    Router.ir(`#/caminhos/${r.id}/dia/${r.dia + 1}`);
    pagina.querySelector('#percursoTexto')?.scrollIntoView({ block: 'center' });
  });
  Router.rota(/^#\/caminhos$/, biblioteca);
  Router.rota(/^#\/caminhos\/([a-z0-9-]+)(?:\/dia\/(\d+))?(?:\/volta\/(\d+))?$/, (id, dia, volta) =>
    abrir(id, volta === undefined ? undefined : Number(volta), dia === undefined ? undefined : Number(dia) - 1));
  Router.rota(/^#\/caminhos\/([a-z0-9]+)\/fim\/(\d+)$/, (id, volta) => {
    const h = percurso(id) && estado(id).historico.find((x) => (x.volta || 0) === Number(volta));
    if (h) encerrar(id, Number(volta), h); else biblioteca();
  });
  /* de volta ao percurso (também pelo voltar do telemóvel), a pausa terminou */
  document.addEventListener('rota', (e) => { if (regresso && ['biblioteca', 'caminho', 'percurso'].includes(e.detail)) definirRegresso(null); });
  document.addEventListener('pausa-calma', () => definirRegresso({ id: 'calma-atual' }));

  /* No fim da prática, um ecrã claro com o botão para voltar ao dia */
  const textoDoFim = (texto) => { $('cycleTexto').innerHTML = `${texto}<br>✦<br>Bem feito.`; };
  const voltar = () => {
    if (!regresso) return;
    if (history.state?.n > 0) history.back(); else $('caminhoBtn').click();
  };
  document.addEventListener('respiracao-completa', () => {
    textoDoFim(regresso ? 'RESPIRAÇÃO CONCLUÍDA' : 'CICLO COMPLETO'); /* o ecrã é aberto pela Respiração */
  });
  document.addEventListener('silencio-completo', () => {
    if (!regresso || !$('silencio').classList.contains('active')) return;
    textoDoFim('SILÊNCIO CONCLUÍDO');
    $('cycleDone').classList.add('show');
  });
  $('closeCycleBtn').addEventListener('click', () => { $('cycleDone').classList.remove('show'); voltar(); });
  document.querySelectorAll('.volta-percurso').forEach((b) => b.addEventListener('click', voltar));
  $('caminhoBiblioteca').addEventListener('click', () => Router.voltar('#/caminhos'));
})();
