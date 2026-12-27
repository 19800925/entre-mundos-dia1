/* ══════════════════════════════════
   CAMINHOS DE REGRESSO A TI · Recuperar a calma (guardado só neste telemóvel)
══════════════════════════════════ */
(() => {
  const NIVEIS = {
    1: { chave: 'entreMundos.caminho.v1', dias: caminhoCalma, medalhas: medalhasCalma, final: perguntaFinal, img: 'medalha', nome: 'Recuperar a calma', fundo: '', legenda: 'Um caminho de 7 dias.' },
    2: { chave: 'entreMundos.caminho2.v1', dias: caminhoCalma2, medalhas: medalhasCalma2, final: perguntaFinal2, img: 'medalha2', nome: 'Recuperar a calma · Nível 2', fundo: "url('caminho-fundo-2.webp')", legenda: 'Nível 2: ir mais fundo em ti.' },
    3: { chave: 'entreMundos.caminho3.v1', dias: caminhoCalma3, medalhas: medalhasCalma3, final: perguntaFinal3, img: 'medalha3', nome: 'Recuperar a calma · Nível 3', fundo: "url('caminho-fundo-3.webp')", legenda: 'Nível 3: ser gentil contigo.' },
    4: { chave: 'entreMundos.caminho4.v1', dias: caminhoCalma4, medalhas: medalhasCalma4, final: perguntaFinal4, img: 'medalha4', nome: 'Recuperar a calma · Nível 4', fundo: "url('caminho-fundo-4.webp')", legenda: 'Nível 4: viver com sentido.' },
  };
  let nivel = 1;
  const N = () => NIVEIS[nivel];
  const $ = (id) => document.getElementById(id);
  const ecra = $('caminho');
  const trilho = $('caminhoTrilho');
  const cartao = $('caminhoDia');
  const estado = $('caminhoEstado');
  const recomecar = $('caminhoRecomecar');
  let aberto = 0;

  const hoje = () => new Date().toDateString();
  const vazio = () => ({ feitos: [], voltou: false, tarefa: {}, medalhas: [], historico: [], inicio: null });

  /* feitos: data em que cada dia foi concluído. null se não for possível ler */
  function ler() {
    try {
      const d = JSON.parse(localStorage.getItem(N().chave) || 'null');
      if (d === null) return vazio();
      return d && Array.isArray(d.feitos) ? { ...vazio(), ...d } : null;
    } catch (e) { return null; }
  }

  function gravar(d) {
    try { localStorage.setItem(N().chave, JSON.stringify(d)); return true; }
    catch (e) { showToast('Não foi possível guardar'); return false; }
  }

  /* Cada nível só abre depois de completar o anterior */
  const lerNivel = (n) => {
    try { return JSON.parse(localStorage.getItem(NIVEIS[n].chave) || 'null') || {}; }
    catch (e) { return {}; }
  };
  const completou = (n) => {
    const d = lerNivel(n);
    return !!(d.historico?.length || d.feitos?.length >= NIVEIS[n].dias.length);
  };
  const desbloqueado = (n) => n === 1 || (desbloqueado(n - 1) && completou(n - 1));
  /* abre no nível mais alto já começado */
  [2, 3, 4].forEach((n) => { if (desbloqueado(n) && (lerNivel(n).feitos?.length || lerNivel(n).tarefa)) nivel = n; });

  function mudarNivel(n) {
    nivel = n;
    entrar();
  }

  function desenharNiveis() {
    const zona = $('caminhoNiveis');
    zona.textContent = '';
    $('caminhoLegenda').textContent = N().legenda;
    trilho.style.backgroundImage = N().fundo;
    [1, 2, 3, 4].forEach((n) => {
      const livre = desbloqueado(n);
      const b = novo('button', n === nivel ? 'pill gold' : 'pill', livre ? `NÍVEL ${n}` : `🔒 NÍVEL ${n}`);
      b.disabled = !livre;
      b.setAttribute('aria-pressed', n === nivel);
      if (!livre) b.setAttribute('aria-label', `Nível ${n}: abre depois de concluíres o nível ${n - 1}`);
      b.addEventListener('click', () => mudarNivel(n));
      zona.append(b);
    });
    if (!window.EM_TESTE) return;
    const t = novo('button', 'paginas-link', window.EM_TESTE_LIVRE ? 'TESTE: DIAS ABERTOS ✓' : 'TESTE: ABRIR O DIA SEGUINTE JÁ');
    t.addEventListener('click', () => { window.EM_TESTE_LIVRE = !window.EM_TESTE_LIVRE; entrar(); });
    zona.append(t);
  }

  /* Falhar um dia não faz perder progresso */
  const atualizar = ler;

  /* Um dia novo por cada dia, depois de cumprida a tarefa do anterior */
  function disponivel(i, d) {
    const n = d.feitos.length;
    if (i < n) return true;
    return i === n && (window.EM_TESTE_LIVRE || d.voltou || d.feitos[n - 1] !== hoje());
  }

  /* A tarefa de hoje: escrever a reflexão e fazer a prática */
  function marcar(parte) {
    const d = ler();
    if (!d || d.feitos.length >= N().dias.length || !disponivel(d.feitos.length, d)) return;
    const dia = d.feitos.length;
    if (d.tarefa.dia !== dia) d.tarefa = { dia };
    if (d.tarefa[parte]) return;
    d.tarefa[parte] = true;
    gravar(d);
    if (ecra.classList.contains('active')) desenhar();
  }

  const novo = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  };

  function abrirEscrita() {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    $('escrita').classList.add('active');
    document.dispatchEvent(new CustomEvent('abrir-escrita'));
  }

  function irPara(tab) {
    document.querySelector(`[data-pausa="${tab}"], .nav-item[data-tab="${tab}"]`).click();
  }

  let perguntaAberta = null;

  function escrever(pergunta, contaParaHoje) {
    abrirEscrita();
    voltarPara = 'caminho';
    $('escrita').classList.add('da-jornada');
    $('escritaNovo').click();
    const campo = $('escritaTexto');
    campo.value = `${pergunta}\n\n`;
    campo.setSelectionRange(campo.value.length, campo.value.length);
    perguntaAberta = contaParaHoje ? pergunta : null;
    $('escrita').scrollTo({ top: 0 });
  }

  $('escritaTexto').addEventListener('input', (ev) => {
    const v = ev.target.value;
    if (perguntaAberta && v.startsWith(perguntaAberta) && v.slice(perguntaAberta.length).trim().length >= 3) marcar('escrita');
  });

  /* A prática conta quando o exercício chega ao fim */
  const praticaDeHoje = () => {
    const d = ler();
    return d && N().dias[d.feitos.length];
  };
  document.addEventListener('respiracao-completa', () => {
    if (praticaDeHoje()?.tipo === 'respiracao') marcar('pratica');
  });
  document.addEventListener('silencio-completo', (e) => {
    const dia = praticaDeHoje();
    if (dia?.tipo === 'silencio' && e.detail >= dia.seg) marcar('pratica');
  });

  function imagemMedalha(i) {
    const img = novo('img');
    img.src = `${N().img}-${i + 1}.webp`;
    img.alt = '';
    return img;
  }

  /* A resposta é o texto da Escrita da Alma que começa pela pergunta */
  function resposta(pergunta) {
    try {
      const textos = JSON.parse(localStorage.getItem('entreMundos.escrita.v1') || '[]');
      const t = textos.filter((e) => e.texto.startsWith(pergunta) && e.texto.slice(pergunta.length).trim())
        .sort((a, b) => b.criado - a.criado)[0];
      return t ? t.texto.slice(pergunta.length).trim() : '';
    } catch (e) { return ''; }
  }

  function mostrarResposta(pergunta) {
    const r = resposta(pergunta);
    if (r) cartao.append(novo('h3', '', 'A TUA RESPOSTA'), novo('p', 'caminho-resposta', r));
  }

  function festejar(novas) {
    if (!novas.length) return;
    const [i, ...resto] = novas;
    const [nome, frase] = N().medalhas[i];
    const fundo = novo('div', 'festa');
    fundo.setAttribute('role', 'dialog');
    fundo.setAttribute('aria-label', `Medalha: ${nome}`);
    const palco = novo('div', 'festa-palco');
    palco.append(imagemMedalha(i));
    const b = novo('button', 'pill gold', 'CONTINUAR');
    b.addEventListener('click', () => { fundo.remove(); festejar(resto); });
    fundo.append(novo('p', 'festa-titulo', 'CONQUISTASTE'), palco, novo('h2', '', nome), novo('p', 'festa-frase', frase), b);
    document.querySelector('.app-shell').append(fundo);
  }

  function desenharExtras(d) {
    const zona = $('caminhoExtras');
    zona.textContent = '';
    zona.append(novo('h3', '', 'AS TUAS MEDALHAS'));
    const grelha = novo('div', 'medalhas');
    const legenda = novo('p', 'medalha-legenda', 'Toca numa medalha para a conhecer.');
    N().medalhas.forEach(([nome, frase], i) => {
      const ganha = d.medalhas.includes(i);
      const b = novo('button', ganha ? 'medalha' : 'medalha por-ganhar');
      b.setAttribute('aria-label', ganha ? nome : `${nome}, por conquistar`);
      b.append(imagemMedalha(i), novo('span', '', nome));
      b.addEventListener('click', () => {
        if (ganha) festejar([i]);
        else legenda.textContent = i < N().dias.length ? `Conclui o dia ${i + 1} para a conquistar.` : 'Completa os sete dias para a conquistar.';
      });
      grelha.append(b);
    });
    zona.append(grelha, legenda);
    if (!d.historico.length) return;
    zona.append(novo('h3', '', 'CAMINHOS CONCLUÍDOS'));
    const data = (x) => new Date(x).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
    d.historico.forEach((h) => zona.append(novo('p', 'caminho-feito', `${N().nome} · ${data(h.inicio)} a ${data(h.fim)}`)));
  }

  function desenharFinal() {
    cartao.append(novo('h3', 'final', 'REFLEXÃO FINAL'), novo('p', '', N().final));
    const b = novo('button', 'pill', 'ESCREVER');
    b.addEventListener('click', () => escrever(N().final, false));
    cartao.append(b);
    mostrarResposta(N().final);
    if (NIVEIS[nivel + 1]) {
      const proximo = nivel + 1;
      const c = novo('button', 'pill gold destaque-nivel', `✦ CONTINUAR PARA O NÍVEL ${proximo} ✦`);
      c.addEventListener('click', () => mudarNivel(proximo));
      cartao.append(c);
    }
  }

  /* A reflexão de hoje escreve-se no próprio dia e fica nos textos, como sempre */
  function textoDeHoje(pergunta) {
    const d = ler();
    if (!d || d.tarefa.dia !== aberto) return null;
    try {
      const textos = JSON.parse(localStorage.getItem('entreMundos.escrita.v1') || '[]');
      if (d.tarefa.texto) return textos.find((t) => t.id === d.tarefa.texto) || null;
      /* reflexão começada antes desta versão */
      return d.tarefa.escrita ? textos.filter((t) => t.texto.startsWith(pergunta)).sort((a, b) => b.criado - a.criado)[0] || null : null;
    } catch (e) { return null; }
  }

  function guardarDeHoje(pergunta, resposta) {
    const d = ler();
    if (!d) return false;
    if (d.tarefa.dia !== aberto) d.tarefa = { dia: aberto };
    let textos;
    try { textos = JSON.parse(localStorage.getItem('entreMundos.escrita.v1') || '[]'); } catch (e) { return false; }
    if (!Array.isArray(textos)) return false;
    let t = textos.find((x) => x.id === textoDeHoje(pergunta)?.id);
    const agora = Date.now();
    if (!t) {
      if (!resposta.trim()) return true;
      t = { id: `${agora}-calma-${aberto}`, criado: agora };
      textos.push(t);
    }
    t.texto = `${pergunta}\n\n${resposta}`;
    t.alterado = agora;
    try { localStorage.setItem('entreMundos.escrita.v1', JSON.stringify(textos)); }
    catch (e) { return false; }
    d.tarefa.texto = t.id;
    if (resposta.trim().length >= 3) d.tarefa.escrita = true;
    return gravar(d);
  }

  function escreverAqui(d, depois) {
    const guardado = textoDeHoje(d.pergunta);
    const campo = novo('textarea');
    campo.id = 'caminhoTexto';
    campo.rows = 4;
    campo.placeholder = 'Escreve à tua maneira…';
    campo.setAttribute('aria-label', 'A tua reflexão');
    campo.value = guardado ? guardado.texto.slice(d.pergunta.length).trim() : '';
    const aviso = novo('p', 'caminho-falta', guardado ? 'Guardado neste telemóvel.' : '');
    campo.addEventListener('input', () => {
      aviso.textContent = guardarDeHoje(d.pergunta, campo.value) ? 'Guardado ✦' : 'Atenção: não foi possível guardar. Copia o teu texto.';
      depois();
    });
    const rotulo = { respiracao: 'GUARDAR E IR RESPIRAR ✦', silencio: 'GUARDAR E IR PARA O SILÊNCIO ✦' }[d.tipo] || 'GUARDAR E CONTINUAR ✦';
    const b = novo('button', 'pill gold', rotulo);
    b.id = 'caminhoGuardar';
    b.addEventListener('click', () => {
      if (campo.value.trim().length < 3) { showToast('Escreve algumas palavras primeiro'); campo.focus(); return; }
      if (!guardarDeHoje(d.pergunta, campo.value)) { showToast('Não foi possível guardar'); return; }
      campo.blur();
      if (d.tipo) fazerPratica(d);
      else cartao.querySelector('.caminho-pratica').scrollIntoView({ behavior: 'smooth' });
    });
    cartao.append(campo, aviso, b);
  }

  function fazerPratica(d) {
    if (d.seg) document.querySelector(`.preset[data-seconds="${d.seg}"]`).click();
    irPara(d.tipo);
    document.dispatchEvent(new CustomEvent('pausa-calma'));
  }

  function desenharDia(estadoAtual) {
    const d = N().dias[aberto];
    const emCurso = aberto === estadoAtual.feitos.length;
    const tarefa = estadoAtual.tarefa.dia === aberto ? estadoAtual.tarefa : {};
    const titulo = (nome, feito) => novo('h3', '', emCurso && feito ? `${nome} ✓` : nome);
    cartao.textContent = '';
    cartao.append(novo('h2', '', `DIA ${aberto + 1} · ${d.titulo.toUpperCase()}`), novo('p', 'caminho-mensagem', d.mensagem));
    cartao.append(titulo('REFLEXÃO', tarefa.escrita), novo('p', '', d.pergunta));
    const tituloReflexao = cartao.querySelector('h3');
    let concluir, falta;
    if (emCurso) {
      escreverAqui(d, () => {
        const t = ler().tarefa;
        if (t.dia !== aberto || !t.escrita) return;
        tituloReflexao.textContent = 'REFLEXÃO ✓';
        if (t.pratica) { concluir.disabled = false; falta.hidden = true; }
      });
    } else mostrarResposta(d.pergunta); /* dia concluído: só para ler */
    const tituloPratica = titulo('PRÁTICA', tarefa.pratica);
    tituloPratica.className = 'caminho-pratica';
    cartao.append(tituloPratica, novo('p', '', d.pratica));
    if (emCurso && d.tipo) {
      const b = novo('button', 'pill', d.tipo === 'respiracao' ? 'IR RESPIRAR' : 'IR PARA O SILÊNCIO');
      b.addEventListener('click', () => fazerPratica(d));
      cartao.append(b);
    } else if (emCurso && !tarefa.pratica) {
      const b = novo('button', 'pill', 'JÁ FIZ');
      b.addEventListener('click', () => marcar('pratica'));
      cartao.append(b);
    }
    if (!emCurso) return;
    const cumprida = tarefa.escrita && tarefa.pratica;
    const b = novo('button', 'pill gold caminho-concluir', 'CONCLUIR O DIA ✦');
    b.disabled = !cumprida;
    concluir = b;
    b.addEventListener('click', () => {
      const atual = ler();
      if (!atual || atual.feitos.length !== aberto) return;
      const feitos = [...atual.feitos, hoje()];
      const completo = feitos.length === N().dias.length;
      const novas = [aberto, ...(completo ? [N().dias.length] : [])].filter((m) => !atual.medalhas.includes(m));
      const inicio = atual.inicio || feitos[0];
      const historico = completo ? [{ inicio, fim: hoje() }, ...atual.historico] : atual.historico;
      if (!gravar({ feitos, voltou: false, tarefa: {}, medalhas: [...atual.medalhas, ...novas], historico, inicio })) return;
      desenhar();
      ecra.scrollTo({ top: 0, behavior: 'smooth' });
      festejar(novas);
    });
    cartao.append(b);
    falta = novo('p', 'caminho-falta', 'Para concluir, escreve a tua reflexão e faz a prática.');
    falta.hidden = !!cumprida;
    cartao.append(falta);
  }

  /* O mapa: um caminho que sobe a montanha, do dia 1 ao dia 7 */
  const PONTOS = [[180, 480], [272, 418], [176, 354], [88, 290], [180, 226], [262, 158], [180, 84]];

  function desenharTrilho(d) {
    const troco = (i) => {
      const [x1, y1] = PONTOS[i];
      const [x2, y2] = PONTOS[i + 1];
      return `M${x1} ${y1} C${x1} ${y1 - 44} ${x2} ${y2 + 44} ${x2} ${y2}`;
    };
    const linhas = PONTOS.slice(1).map((_, i) =>
      `<path d="${troco(i)}" class="${i < d.feitos.length ? 'andado' : 'por-andar'}"/>`).join('');
    trilho.innerHTML = `<svg viewBox="0 0 360 520" aria-hidden="true">
      <path class="partida" d="M180 520 V480"/>${linhas}</svg>`;
    N().dias.forEach((dia, i) => {
      const [x, y] = PONTOS[i];
      const b = novo('button', 'passo', i < d.feitos.length ? '' : String(i + 1));
      if (i < d.feitos.length) b.append(imagemMedalha(i));
      if (i < d.feitos.length) b.classList.add('feito');
      if (i === aberto) b.classList.add('aberto');
      b.disabled = !disponivel(i, d);
      b.style.left = `${(x / 360) * 100}%`;
      b.style.top = `${(y / 520) * 100}%`;
      b.setAttribute('aria-label', `Dia ${i + 1}: ${dia.titulo}`);
      b.addEventListener('click', () => { aberto = i; desenhar(); cartao.scrollIntoView({ behavior: 'smooth' }); });
      const nome = novo('span', x > 180 ? 'passo-nome esquerda' : 'passo-nome', dia.titulo);
      nome.style.left = b.style.left;
      nome.style.top = b.style.top;
      trilho.append(b, nome);
    });
  }

  function desenhar() {
    const d = atualizar();
    desenharNiveis();
    trilho.textContent = '';
    cartao.textContent = '';
    if (!d) { estado.textContent = 'Não foi possível ler o teu caminho.'; return; }
    const n = d.feitos.length;
    desenharTrilho(d);
    if (n >= N().dias.length) estado.textContent = 'Completaste o caminho ✦ Podes rever qualquer dia.';
    else if (!disponivel(n, d)) estado.textContent = `Dia ${n} concluído ✦ O dia ${n + 1} abre amanhã.`;
    else estado.textContent = n ? `Segue para o dia ${n + 1}.` : 'Um passo por dia, cerca de cinco minutos.';
    recomecar.hidden = !n;
    if (disponivel(aberto, d)) desenharDia(d);
    if (n >= N().dias.length && aberto === N().dias.length - 1) desenharFinal();
    desenharExtras(d);
  }

  /* Ao entrar, abre o dia por fazer e mostra essa parte do caminho */
  function entrar() {
    const d = atualizar() || vazio();
    const n = d.feitos.length;
    aberto = n < N().dias.length && disponivel(n, d) ? n : Math.max(n - 1, 0);
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    ecra.classList.add('active');
    desenhar();
    const passo = trilho.querySelector('.passo.aberto');
    ecra.scrollTop = 0;
    /* Com a reflexão já escrita, mostra o que falta fazer */
    if (d.tarefa.dia === aberto && d.tarefa.escrita) {
      cartao.querySelector('.caminho-pratica')?.scrollIntoView();
      return;
    }
    if (passo) ecra.scrollTop = Math.max(0, trilho.offsetTop + passo.offsetTop - ecra.clientHeight * 0.55);
  }

  document.addEventListener('abrir-calma', (e) => { if (e.detail) nivel = e.detail; entrar(); });
  /* A Escrita volta ao sítio de onde se veio: a Calma ou a Biblioteca */
  let voltarPara = 'caminho';
  $('escritaVoltar').addEventListener('click', () => {
    if (voltarPara === 'caminho') entrar();
    else $('caminhoBtn').click();
  });
  /* O texto já se guarda sozinho: este botão leva de volta à prática do dia */
  $('escritaContinuar').addEventListener('click', () => {
    $('escritaTexto').blur();
    entrar();
    cartao.querySelectorAll('h3')[1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('caminhoTextos').addEventListener('click', () => { abrirEscrita(); voltarPara = 'biblioteca'; $('escrita').classList.remove('da-jornada'); $('escrita').scrollTo({ top: 0 }); });
  recomecar.addEventListener('click', () => {
    if (!confirm('Recomeçar desde o dia 1? Os textos, as medalhas e o histórico ficam guardados.')) return;
    const d = ler();
    if (d && gravar({ ...vazio(), medalhas: d.medalhas, historico: d.historico })) { aberto = 0; desenhar(); }
  });
})();
