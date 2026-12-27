/* ══════════════════════════════════
   ESCRITA DA ALMA (guardada só neste telemóvel)
══════════════════════════════════ */
(() => {
  const CHAVE = 'entreMundos.escrita.v1';
  const $ = (id) => document.getElementById(id);
  const campo = $('escritaTexto');
  const estado = $('escritaEstado');
  const lista = $('escritaLista');
  const btnApagar = $('escritaApagar');
  let atual = null;

  /* Devolve null se não for possível ler, para nunca escrever por cima */
  function ler() {
    try {
      const dados = JSON.parse(localStorage.getItem(CHAVE) || '[]');
      return Array.isArray(dados) ? dados : null;
    } catch (e) { return null; }
  }

  function gravar(entradas) {
    try { localStorage.setItem(CHAVE, JSON.stringify(entradas)); return true; }
    catch (e) { return false; }
  }

  function guardar() {
    const texto = campo.value;
    if (!texto.trim()) {
      estado.textContent = atual ? 'Para apagar este texto, toca em APAGAR.' : '';
      return;
    }
    const entradas = ler();
    const agora = Date.now();
    let ok = false;
    if (entradas) {
      let e = entradas.find((x) => x.id === atual);
      if (!e) {
        e = { id: atual || `${agora}-${Math.random().toString(36).slice(2, 8)}`, criado: agora };
        atual = e.id;
        entradas.push(e);
      }
      if (e.texto !== texto) { e.texto = texto; e.alterado = agora; }
      ok = gravar(entradas);
    }
    estado.textContent = ok ? 'Guardado ✦' : 'Atenção: não foi possível guardar. Copia o teu texto.';
    btnApagar.hidden = !ok;
    desenhar();
  }

  function abrir(e) {
    atual = e ? e.id : null;
    campo.value = e ? e.texto : '';
    estado.textContent = '';
    btnApagar.hidden = !e;
  }

  function desenhar() {
    lista.textContent = '';
    const entradas = ler();
    if (!entradas || !entradas.length) {
      const p = document.createElement('p');
      p.className = 'escrita-vazio';
      p.textContent = entradas ? 'Ainda não há textos.' : 'Não foi possível ler os textos.';
      lista.append(p);
      return;
    }
    let diaAnterior = '';
    [...entradas].sort((a, b) => b.criado - a.criado).forEach((e) => {
      const data = new Date(e.criado);
      const dia = data.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
      if (dia !== diaAnterior) {
        const h = document.createElement('h3');
        h.textContent = dia;
        lista.append(h);
        diaAnterior = dia;
      }
      const b = document.createElement('button');
      b.className = 'escrita-item';
      const hora = document.createElement('small');
      hora.textContent = data.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
      const resumo = document.createElement('span');
      resumo.textContent = e.texto;
      b.append(hora, resumo);
      b.addEventListener('click', () => {
        abrir(e);
        $('escrita').scrollTo({ top: 0, behavior: 'smooth' });
      });
      lista.append(b);
    });
  }

  campo.addEventListener('input', guardar);

  $('escritaNovo').addEventListener('click', () => { abrir(null); campo.focus(); });

  btnApagar.addEventListener('click', () => {
    if (!confirm('Apagar este texto? Não é possível recuperar.')) return;
    const entradas = ler();
    if (!entradas || !gravar(entradas.filter((e) => e.id !== atual))) {
      showToast('Não foi possível apagar');
      return;
    }
    abrir(null);
    desenhar();
  });

  $('escritaExportar').addEventListener('click', async () => {
    const entradas = ler();
    if (!entradas || !entradas.length) { showToast('Ainda não há textos'); return; }
    const nome = `entre-mundos-escrita-${new Date().toISOString().slice(0, 10)}.txt`;
    const ficheiro = new File([JSON.stringify(entradas, null, 2)], nome, { type: 'text/plain' });
    if (navigator.canShare && navigator.canShare({ files: [ficheiro] })) {
      try { await navigator.share({ files: [ficheiro] }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(ficheiro);
    a.download = nome;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $('escritaImportar').addEventListener('click', () => $('escritaFicheiro').click());

  /* Repor junta os textos da cópia aos existentes, sem apagar nada */
  $('escritaFicheiro').addEventListener('change', async (ev) => {
    const ficheiro = ev.target.files[0];
    ev.target.value = '';
    if (!ficheiro) return;
    try {
      const copia = JSON.parse(await ficheiro.text());
      const valida = (e) => e && typeof e.id === 'string' && typeof e.texto === 'string'
        && Number.isFinite(e.criado) && Number.isFinite(e.alterado);
      if (!Array.isArray(copia) || !copia.every(valida)) throw new Error('formato');
      const entradas = ler();
      if (!entradas) throw new Error('leitura');
      const porId = new Map(entradas.map((e) => [e.id, e]));
      copia.forEach((e) => {
        const existente = porId.get(e.id);
        if (!existente || e.alterado > existente.alterado) porId.set(e.id, e);
      });
      if (!gravar([...porId.values()])) throw new Error('espaço');
      abrir(null);
      desenhar();
      showToast('Cópia reposta ✦');
    } catch (e) { showToast('Ficheiro não reconhecido'); }
  });

  desenhar();
})();
