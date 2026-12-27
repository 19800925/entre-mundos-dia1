/* ══════════════════════════════════
   CARTAS FALADAS: gravação e arquivo dos áudios.
   Ficam só neste telemóvel (IndexedDB) e na cópia de segurança.
══════════════════════════════════ */
const AUDIO = (() => {
  const BASE = 'entreMundos.audio';
  const LOJA = 'audios';
  const LIMITE = 300; /* segundos */

  function loja(modo, fazer) {
    return new Promise((ok, falha) => {
      const abrir = indexedDB.open(BASE, 1);
      abrir.onupgradeneeded = () => abrir.result.createObjectStore(LOJA);
      abrir.onerror = () => falha(abrir.error);
      abrir.onsuccess = () => {
        const bd = abrir.result;
        const t = bd.transaction(LOJA, modo);
        const pedido = fazer(t.objectStore(LOJA));
        t.oncomplete = () => { bd.close(); ok(pedido.result); };
        t.onerror = t.onabort = () => { bd.close(); falha(t.error); };
      };
    });
  }

  /* Guarda os bytes e não o Blob: é o que o Safari aceita melhor */
  async function guardar(id, blob, segundos) {
    const dados = await blob.arrayBuffer();
    await loja('readwrite', (l) => l.put({ dados, tipo: blob.type, segundos }, id));
  }
  async function ler(id) {
    const g = await loja('readonly', (l) => l.get(id));
    return g ? { blob: new Blob([g.dados], { type: g.tipo }), segundos: g.segundos } : null;
  }
  const apagar = (id) => loja('readwrite', (l) => l.delete(id)).catch(() => {});

  const tempo = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  /* ── Gravador ── */
  let aGravar = null;
  const parar = () => { if (aGravar && aGravar.state !== 'inactive') aGravar.stop(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); });

  function gravador() {
    const caixa = document.createElement('div');
    caixa.className = 'gravador';
    const relogio = document.createElement('p');
    relogio.className = 'gravador-tempo';
    relogio.setAttribute('aria-live', 'off');
    const ouvir = document.createElement('audio');
    ouvir.controls = true;
    ouvir.setAttribute('aria-label', 'Ouvir a gravação');
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'pill gold';
    const nota = document.createElement('p');
    nota.className = 'gravador-nota';
    nota.textContent = 'Até 5 minutos. Podes parar quando quiseres.';
    caixa.append(relogio, ouvir, botao, nota);
    let atual = null; /* { blob, segundos } */
    let pedido = false;

    function mostrar() {
      relogio.textContent = atual ? `Gravação de ${tempo(atual.segundos)}` : '0:00';
      botao.textContent = atual ? 'GRAVAR DE NOVO' : '● GRAVAR';
      if (ouvir.src) URL.revokeObjectURL(ouvir.src);
      ouvir.hidden = !atual;
      if (atual) ouvir.src = URL.createObjectURL(atual.blob);
      else ouvir.removeAttribute('src');
    }

    async function gravar() {
      if (!navigator.mediaDevices || !window.MediaRecorder) { showToast('Este aparelho não permite gravar'); return; }
      if (atual && !confirm('Gravar de novo apaga esta gravação. Continuar?')) return;
      pedido = true;
      let fluxo;
      try { fluxo = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) { showToast('Autoriza o microfone para gravar'); pedido = false; return; }
      pedido = false;
      const soltar = () => fluxo.getTracks().forEach((t) => t.stop());
      /* se entretanto saíste daqui, o microfone fecha-se logo */
      if (!caixa.isConnected || !caixa.offsetParent) { soltar(); return; }
      let r;
      try { r = new MediaRecorder(fluxo, { audioBitsPerSecond: 64000 }); r.start(1000); }
      catch (e) { soltar(); showToast('Não foi possível gravar'); return; }
      const bocados = [];
      const inicio = Date.now();
      let segundos = 0;
      const conta = setInterval(() => {
        segundos = Math.floor((Date.now() - inicio) / 1000);
        relogio.textContent = `● A gravar ${tempo(Math.min(segundos, LIMITE))}`;
        if (segundos >= LIMITE || !caixa.offsetParent) parar();
      }, 250);
      r.ondataavailable = (e) => { if (e.data.size) bocados.push(e.data); };
      r.onstop = () => {
        clearInterval(conta);
        soltar();
        aGravar = null;
        caixa.classList.remove('a-gravar');
        segundos = Math.min(LIMITE, Math.max(1, Math.round((Date.now() - inicio) / 1000)));
        const blob = new Blob(bocados, { type: r.mimeType || (bocados[0] && bocados[0].type) || 'audio/mp4' });
        if (blob.size) {
          atual = { blob, segundos };
          guardar('rascunho', blob, segundos).catch(() => {});
        } else showToast('A gravação ficou vazia');
        mostrar();
      };
      aGravar = r;
      caixa.classList.add('a-gravar');
      ouvir.pause();
      ouvir.hidden = true;
      relogio.textContent = '● A gravar 0:00';
      botao.textContent = '■ PARAR';
    }

    botao.addEventListener('click', () => { if (aGravar) parar(); else if (!pedido) gravar(); });
    mostrar();
    ler('rascunho').then((g) => { if (g && !atual && !aGravar) { atual = g; mostrar(); } }).catch(() => {});

    caixa.atual = () => atual;
    caixa.gravando = () => !!aGravar || pedido;
    caixa.limpar = () => { atual = null; apagar('rascunho'); mostrar(); };
    return caixa;
  }

  /* Leitor de uma carta guardada */
  function leitor(id) {
    const caixa = document.createElement('div');
    const ouvir = document.createElement('audio');
    ouvir.controls = true;
    ouvir.setAttribute('aria-label', 'Ouvir a carta');
    caixa.append(ouvir);
    const falta = () => { caixa.textContent = 'A gravação não está neste telemóvel.'; };
    ler(id).then((g) => { if (g) ouvir.src = URL.createObjectURL(g.blob); else falta(); }).catch(falta);
    return caixa;
  }

  /* ── Cópia de segurança ── */
  const emTexto = (blob) => new Promise((ok, falha) => {
    const r = new FileReader();
    r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1));
    r.onerror = () => falha(r.error);
    r.readAsDataURL(blob);
  });
  async function exportar(cartas) {
    const todos = {};
    for (const c of cartas || []) {
      if (!c.audio) continue;
      try {
        const g = await ler(c.id);
        if (g) todos[c.id] = { tipo: g.blob.type, segundos: g.segundos, base64: await emTexto(g.blob) };
      } catch (e) { /* ilegível: fica de fora */ }
    }
    return todos;
  }
  async function importar(audios) {
    for (const [id, a] of Object.entries(audios || {})) {
      if (await ler(id)) continue;
      const bytes = Uint8Array.from(atob(a.base64), (c) => c.charCodeAt(0));
      await guardar(id, new Blob([bytes], { type: a.tipo }), a.segundos);
    }
  }

  return { guardar, ler, apagar, gravador, leitor, parar, exportar, importar, tempo };
})();
