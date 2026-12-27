/* ══════════════════════════════════
   CAMINHOS DE REGRESSO A TI · Recuperar a calma (guardado só neste telemóvel)
══════════════════════════════════ */
(() => {
  const CHAVE = 'entreMundos.caminho.v1';
  const $ = (id) => document.getElementById(id);
  const ecra = $('caminho');
  const trilho = $('caminhoTrilho');
  const cartao = $('caminhoDia');
  const estado = $('caminhoEstado');
  const recomecar = $('caminhoRecomecar');
  let aberto = 0;

  const hoje = () => new Date().toDateString();
  const diasDesde = (data) => Math.round((new Date(hoje()) - new Date(data)) / 86400000);
  const vazio = () => ({ feitos: [], voltou: false, tarefa: {} });

  /* feitos: data em que cada dia foi concluído. null se não for possível ler */
  function ler() {
    try {
      const d = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      if (d === null) return vazio();
      return d && Array.isArray(d.feitos) ? d : null;
    } catch (e) { return null; }
  }

  function gravar(d) {
    try { localStorage.setItem(CHAVE, JSON.stringify(d)); return true; }
    catch (e) { showToast('Não foi possível guardar'); return false; }
  }

  /* Se passar um dia inteiro sem concluir, volta-se à última etapa (uma só) */
  function atualizar() {
    const d = ler();
    if (!d) return null;
    const n = d.feitos.length;
    if (n && n < caminhoCalma.length && !d.voltou && diasDesde(d.feitos[n - 1]) >= 2) {
      d.feitos.pop();
      d.voltou = true;
      d.tarefa = {};
      gravar(d);
    }
    return d;
  }

  /* Um dia novo por cada dia, depois de cumprida a tarefa do anterior */
  function disponivel(i, d) {
    const n = d.feitos.length;
    if (i < n) return true;
    return i === n && (d.voltou || d.feitos[n - 1] !== hoje());
  }

  /* A tarefa de hoje: escrever a reflexão e fazer a prática */
  function marcar(parte) {
    const d = ler();
    if (!d || d.feitos.length >= caminhoCalma.length || !disponivel(d.feitos.length, d)) return;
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

  function irPara(tab) {
    document.querySelector(`.nav-item[data-tab="${tab}"]`).click();
  }

  let perguntaAberta = null;

  function escrever(pergunta, contaParaHoje) {
    irPara('escrita');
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
    return d && caminhoCalma[d.feitos.length];
  };
  document.addEventListener('respiracao-completa', () => {
    if (praticaDeHoje()?.tipo === 'respiracao') marcar('pratica');
  });
  document.addEventListener('silencio-completo', (e) => {
    const dia = praticaDeHoje();
    if (dia?.tipo === 'silencio' && e.detail >= dia.seg) marcar('pratica');
  });

  function desenharDia(estadoAtual) {
    const d = caminhoCalma[aberto];
    const emCurso = aberto === estadoAtual.feitos.length;
    const tarefa = estadoAtual.tarefa.dia === aberto ? estadoAtual.tarefa : {};
    const titulo = (nome, feito) => novo('h3', '', emCurso && feito ? `${nome} ✓` : nome);
    cartao.textContent = '';
    cartao.append(novo('h2', '', `DIA ${aberto + 1} · ${d.titulo.toUpperCase()}`), novo('p', 'caminho-mensagem', d.mensagem));
    cartao.append(titulo('REFLEXÃO', tarefa.escrita), novo('p', '', d.pergunta));
    const bEscrever = novo('button', 'pill', 'ESCREVER');
    bEscrever.addEventListener('click', () => escrever(d.pergunta, emCurso));
    cartao.append(bEscrever, titulo('PRÁTICA', tarefa.pratica), novo('p', '', d.pratica));
    if (d.tipo) {
      const b = novo('button', 'pill', d.tipo === 'respiracao' ? 'IR RESPIRAR' : 'IR PARA O SILÊNCIO');
      b.addEventListener('click', () => {
        if (d.seg) document.querySelector(`.preset[data-seconds="${d.seg}"]`).click();
        irPara(d.tipo);
      });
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
    b.addEventListener('click', () => {
      const atual = ler();
      if (!atual || atual.feitos.length !== aberto) return;
      if (!gravar({ feitos: [...atual.feitos, hoje()], voltou: false, tarefa: {} })) return;
      desenhar();
      ecra.scrollTo({ top: 0, behavior: 'smooth' });
    });
    cartao.append(b);
    if (!cumprida) cartao.append(novo('p', 'caminho-falta', 'Para concluir, escreve a tua reflexão e faz a prática.'));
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
      <path class="monte longe" d="M0 330 L70 235 L120 285 L190 165 L250 250 L300 200 L360 270 V520 H0Z"/>
      <path class="monte perto" d="M0 430 L60 370 L125 420 L210 320 L285 405 L360 355 V520 H0Z"/>
      <path class="lua" d="M222 28 a26 26 0 1 0 22 40 a21 21 0 1 1 -22 -40Z"/>
      <path class="partida" d="M180 520 V480"/>${linhas}</svg>`;
    caminhoCalma.forEach((dia, i) => {
      const [x, y] = PONTOS[i];
      const b = novo('button', 'passo', i < d.feitos.length ? '✓' : String(i + 1));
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
    trilho.textContent = '';
    cartao.textContent = '';
    if (!d) { estado.textContent = 'Não foi possível ler o teu caminho.'; return; }
    const n = d.feitos.length;
    desenharTrilho(d);
    if (n >= caminhoCalma.length) estado.textContent = 'Completaste o caminho ✦ Podes rever qualquer dia.';
    else if (!disponivel(n, d)) estado.textContent = `Dia ${n} concluído ✦ O dia ${n + 1} abre amanhã.`;
    else if (d.voltou) estado.textContent = `Passou mais de um dia: regressas à etapa ${n + 1}.`;
    else estado.textContent = n ? `Segue para o dia ${n + 1}.` : 'Um passo por dia, cerca de cinco minutos.';
    recomecar.hidden = !n;
    if (disponivel(aberto, d)) desenharDia(d);
  }

  /* Ao entrar, abre o dia por fazer e mostra essa parte do caminho */
  function entrar() {
    const d = atualizar() || vazio();
    const n = d.feitos.length;
    aberto = n < caminhoCalma.length && disponivel(n, d) ? n : Math.max(n - 1, 0);
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    ecra.classList.add('active');
    desenhar();
    const passo = trilho.querySelector('.passo.aberto');
    ecra.scrollTop = 0;
    if (passo) ecra.scrollTop = Math.max(0, trilho.offsetTop + passo.offsetTop - ecra.clientHeight * 0.55);
  }

  $('caminhoBtn').addEventListener('click', entrar);
  $('caminhoVoltar').addEventListener('click', () => irPara('mensagem'));
  recomecar.addEventListener('click', () => {
    if (!confirm('Recomeçar desde o dia 1? Os textos que escreveste ficam guardados.')) return;
    if (gravar(vazio())) { aberto = 0; desenhar(); }
  });
})();
