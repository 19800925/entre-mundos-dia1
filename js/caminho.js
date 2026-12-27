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

  /* Lista das datas em que cada dia foi concluído; null se não for possível ler */
  function ler() {
    try {
      const d = JSON.parse(localStorage.getItem(CHAVE) || '[]');
      return Array.isArray(d) ? d : null;
    } catch (e) { return null; }
  }

  function gravar(feitos) {
    try { localStorage.setItem(CHAVE, JSON.stringify(feitos)); return true; }
    catch (e) { showToast('Não foi possível guardar'); return false; }
  }

  /* Um dia novo por cada dia; falhar dias não faz perder nada */
  function disponivel(i, feitos) {
    if (i < feitos.length) return true;
    return i === feitos.length && feitos[feitos.length - 1] !== hoje();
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

  function escrever(pergunta) {
    irPara('escrita');
    $('escritaNovo').click();
    const campo = $('escritaTexto');
    campo.value = `${pergunta}\n\n`;
    campo.setSelectionRange(campo.value.length, campo.value.length);
    $('escrita').scrollTo({ top: 0 });
  }

  function desenharDia(feitos) {
    const d = caminhoCalma[aberto];
    cartao.textContent = '';
    cartao.append(novo('h2', '', `DIA ${aberto + 1} · ${d.titulo.toUpperCase()}`), novo('p', 'caminho-mensagem', d.mensagem));
    cartao.append(novo('h3', '', 'REFLEXÃO'), novo('p', '', d.pergunta));
    const bEscrever = novo('button', 'pill', 'ESCREVER');
    bEscrever.addEventListener('click', () => escrever(d.pergunta));
    cartao.append(bEscrever, novo('h3', '', 'PRÁTICA'), novo('p', '', d.pratica));
    if (d.tipo) {
      const b = novo('button', 'pill', d.tipo === 'respiracao' ? 'IR RESPIRAR' : 'IR PARA O SILÊNCIO');
      b.addEventListener('click', () => {
        if (d.seg) document.querySelector(`.preset[data-seconds="${d.seg}"]`).click();
        irPara(d.tipo);
      });
      cartao.append(b);
    }
    if (aberto === feitos.length) {
      const b = novo('button', 'pill gold caminho-concluir', 'CONCLUIR O DIA ✦');
      b.addEventListener('click', () => {
        const atual = ler();
        if (!atual || atual.length !== aberto || !gravar([...atual, hoje()])) return;
        desenhar();
        ecra.scrollTo({ top: 0, behavior: 'smooth' });
      });
      cartao.append(b);
    }
  }

  function desenhar() {
    const feitos = ler();
    trilho.textContent = '';
    cartao.textContent = '';
    if (!feitos) { estado.textContent = 'Não foi possível ler o teu caminho.'; return; }
    caminhoCalma.forEach((d, i) => {
      const li = novo('li');
      const b = novo('button', 'passo', i < feitos.length ? '✓' : String(i + 1));
      if (i < feitos.length) b.classList.add('feito');
      if (i === aberto) b.classList.add('aberto');
      b.disabled = !disponivel(i, feitos);
      b.setAttribute('aria-label', `Dia ${i + 1}: ${d.titulo}`);
      b.addEventListener('click', () => { aberto = i; desenhar(); cartao.scrollIntoView({ behavior: 'smooth' }); });
      li.append(b);
      trilho.append(li);
    });
    if (feitos.length >= caminhoCalma.length) estado.textContent = 'Completaste o caminho ✦ Podes rever qualquer dia.';
    else if (!disponivel(feitos.length, feitos)) estado.textContent = `Dia ${feitos.length} concluído ✦ O dia ${feitos.length + 1} abre amanhã.`;
    else estado.textContent = feitos.length ? 'Continuas onde ficaste, sem pressa.' : 'Um passo por dia, cerca de cinco minutos.';
    recomecar.hidden = !feitos.length;
    if (disponivel(aberto, feitos)) desenharDia(feitos);
  }

  /* Ao entrar, abre o dia por fazer; se ainda não abriu, o último concluído */
  function entrar() {
    const feitos = ler() || [];
    const n = feitos.length;
    aberto = n < caminhoCalma.length && disponivel(n, feitos) ? n : Math.max(n - 1, 0);
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    ecra.classList.add('active');
    desenhar();
    ecra.scrollTo({ top: 0 });
  }

  $('caminhoBtn').addEventListener('click', entrar);
  $('caminhoVoltar').addEventListener('click', () => irPara('mensagem'));
  recomecar.addEventListener('click', () => {
    if (!confirm('Recomeçar desde o dia 1? Os textos que escreveste ficam guardados.')) return;
    if (gravar([])) { aberto = 0; desenhar(); }
  });
})();
