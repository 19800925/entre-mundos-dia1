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
  const procura = $('escritaProcura');
  let atual = null;

  /* Procura sem ligar a maiúsculas nem acentos */
  const simples = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /* Estado escolhido no check-in, por dia */
  function estadosPorDia() {
    try { return JSON.parse(localStorage.getItem('entreMundos.checkin.v1')) || {}; }
    catch (e) { return {}; }
  }

  function chaveDia(d) {
    const dois = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  }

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
    procura.hidden = !entradas || !entradas.length;
    if (!entradas || !entradas.length) {
      procura.value = '';
      const p = document.createElement('p');
      p.className = 'escrita-vazio';
      p.textContent = entradas ? 'Ainda não há textos.' : 'Não foi possível ler os textos.';
      lista.append(p);
      return;
    }
    const estados = estadosPorDia();
    const termo = simples(procura.value.trim());
    const visiveis = entradas.filter((e) => {
      const d = new Date(e.criado);
      const quando = d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
      return !termo || simples(`${e.texto} ${estados[chaveDia(d)] || ''} ${quando}`).includes(termo);
    });
    if (!visiveis.length) {
      const p = document.createElement('p');
      p.className = 'escrita-vazio';
      p.textContent = 'Nenhum texto encontrado.';
      lista.append(p);
      return;
    }
    let diaAnterior = '';
    visiveis.sort((a, b) => b.criado - a.criado).forEach((e) => {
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
      const sentia = estados[chaveDia(data)];
      if (sentia) hora.textContent += ` · ${sentia}`;
      /* Ao procurar, mostra o excerto onde a palavra aparece */
      const onde = termo ? simples(e.texto).indexOf(termo) : -1;
      resumo.textContent = onde > 25 ? `…${e.texto.slice(onde - 15)}` : e.texto;
      b.append(hora, resumo);
      b.addEventListener('click', () => {
        abrir(e);
        $('escrita').scrollTo({ top: 0, behavior: 'smooth' });
      });
      lista.append(b);
    });
  }

  campo.addEventListener('input', guardar);
  procura.addEventListener('input', desenhar);
  /* Atualiza o estado mostrado ao voltar a este separador */
  document.addEventListener('abrir-escrita', desenhar);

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

  /* O resto que a cópia leva: favoritos, histórico, check-in e caminho */
  const OUTRAS = ['entreMundos.favs.v1', 'entreMundos.paginas.v1', 'entreMundos.checkin.v1', 'entreMundos.caminho.v1', 'entreMundos.biblioteca.v1', 'entreMundos.caminho2.v1', 'entreMundos.caminho3.v1', 'entreMundos.caminho4.v1', 'entreMundos.cartas.v1'];
  const unicos = (lista, chave) => [...new Map(lista.map((x) => [chave(x), x])).values()];

  function juntarOutras(dados) {
    const [FAVS, PAGINAS, CHECKIN, CAMINHO, BIBLIOTECA, CAMINHO2, CAMINHO3, CAMINHO4, CARTAS] = OUTRAS;
    const juntar = {
      [BIBLIOTECA]: (aqui, copia) => {
        const todos = { ...(aqui || {}) };
        Object.entries(copia).forEach(([id, c]) => {
          const a = todos[id];
          if (!a) { todos[id] = c; return; }
          const maisAdiante = c.volta > a.volta || (c.volta === a.volta && c.feitos.length > a.feitos.length);
          todos[id] = { ...(maisAdiante ? c : a), historico: unicos([...a.historico, ...c.historico], (h) => h.volta).sort((x, y) => y.volta - x.volta) };
        });
        return todos;
      },
      [FAVS]: (aqui, copia) => [...new Set([...(aqui || []), ...copia])],
      [PAGINAS]: (aqui, copia) => unicos([...(aqui || []), ...copia], (x) => `${x.d}${x.t}`).sort((a, b) => b.d - a.d).slice(0, 500),
      [CHECKIN]: (aqui, copia) => ({ ...copia, ...aqui }),
      [CARTAS]: (aqui, copia) => {
        const porId = new Map(copia.map((c) => [c.id, c]));
        (aqui || []).forEach((c) => porId.set(c.id, { ...c, lida: c.lida || !!porId.get(c.id)?.lida }));
        return [...porId.values()];
      },
      [CAMINHO]: (aqui, copia) => {
        if (!aqui) return copia;
        const maior = (copia.feitos || []).length > (aqui.feitos || []).length ? copia : aqui;
        return {
          ...maior,
          medalhas: [...new Set([...(aqui.medalhas || []), ...(copia.medalhas || [])])],
          historico: unicos([...(aqui.historico || []), ...(copia.historico || [])], (h) => `${h.inicio}${h.fim}`),
        };
      },
    };
    juntar[CAMINHO2] = juntar[CAMINHO3] = juntar[CAMINHO4] = juntar[CAMINHO];
    OUTRAS.forEach((c) => {
      if (!dados[c]) return;
      localStorage.setItem(c, JSON.stringify(juntar[c](JSON.parse(localStorage.getItem(c)), dados[c])));
    });
  }

  /* Os áudios são preparados ao abrir o ecrã: o iPhone só deixa partilhar logo a seguir ao toque */
  const listaCartas = () => { try { return JSON.parse(localStorage.getItem('entreMundos.cartas.v1')) || []; } catch (e) { return []; } };
  let audios = null;
  new MutationObserver(() => {
    audios = $('escrita').classList.contains('active') ? AUDIO.exportar(listaCartas()) : null;
  }).observe($('escrita'), { attributes: true, attributeFilter: ['class'] });

  $('escritaExportar').addEventListener('click', async () => {
    const entradas = ler();
    if (!entradas) { showToast('Não foi possível ler os textos'); return; }
    const dados = {};
    OUTRAS.forEach((c) => {
      try { const v = JSON.parse(localStorage.getItem(c)); if (v) dados[c] = v; } catch (e) { /* ilegível: fica de fora */ }
    });
    if (!entradas.length && !Object.keys(dados).length) { showToast('Ainda não há nada para guardar'); return; }
    const nome = `entre-mundos-escrita-${new Date().toISOString().slice(0, 10)}.txt`;
    const ficheiro = new File([JSON.stringify({ versao: 2, textos: entradas, dados, audios: await (audios || AUDIO.exportar(listaCartas())) }, null, 2)], nome, { type: 'text/plain' });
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
      const lido = JSON.parse(await ficheiro.text());
      /* cópias antigas são só a lista de textos */
      const copia = Array.isArray(lido) ? lido : lido && lido.textos;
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
      if (lido.dados) juntarOutras(lido.dados);
      if (lido.audios) await AUDIO.importar(lido.audios);
      abrir(null);
      desenhar();
      showToast('Cópia reposta ✦');
      if (lido.dados) setTimeout(() => location.reload(), 900);
    } catch (e) { showToast('Ficheiro não reconhecido'); }
  });

  desenhar();
})();
