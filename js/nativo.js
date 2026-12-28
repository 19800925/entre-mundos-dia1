/* ══════════════════════════════════
   APP DE IPHONE: só faz alguma coisa dentro da app. No site não muda nada.
══════════════════════════════════ */
(() => {
  const ponte = window.webkit?.messageHandlers?.em;
  if (!ponte) return;
  const pedir = (acao, dados = {}) => ponte.postMessage({ acao, ...dados });
  const novo = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  };
  const botao = (texto, classe, fazer) => { const b = novo('button', classe, texto); b.addEventListener('click', fazer); return b; };
  document.body.classList.add('nativo');

  /* links de cartas apontam para o site, que qualquer pessoa consegue abrir */
  window.EM_BASE = 'https://19800925.github.io/entre-mundos-dia1/';
  Object.defineProperty(navigator, 'standalone', { get: () => true });
  navigator.vibrate = () => { pedir('vibrar'); return true; };

  /* partilhar e guardar ficheiros passam pela folha de partilha do iPhone */
  const base64 = (blob) => new Promise((ok, falha) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1] || '');
    r.onerror = () => falha(r.error);
    r.readAsDataURL(blob);
  });
  const partilhar = async ({ text = '', url = '', files = [] } = {}) => {
    const ficheiros = await Promise.all([...files].map(async (f) => ({ nome: f.name, dados: await base64(f) })));
    const feito = await pedir('partilhar', { texto: text, url, ficheiros });
    if (!feito) throw new DOMException('cancelado', 'AbortError');
  };
  Object.defineProperty(navigator, 'share', { value: partilhar, configurable: true });
  Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });

  /* ── Compra única ── */
  const PAGOS = /^#\/caminhos\/(?!calma(?:\/|$))[a-z0-9-]+/;
  let loja = { comprado: false, preco: '' };
  const actualizar = async (acao = 'estado') => {
    const r = await pedir(acao);
    if (r) loja = r;
    return loja;
  };
  const pronto = actualizar();

  function fechar() { document.getElementById('compra')?.remove(); }
  function oferta() {
    fechar();
    const fundo = novo('div', 'boas-vindas');
    fundo.id = 'compra';
    fundo.setAttribute('role', 'dialog');
    fundo.setAttribute('aria-label', 'Entre Mundos completo');
    const nota = novo('p', 'nota');
    const agir = async (acao, falhou) => {
      nota.textContent = 'Um momento…';
      await actualizar(acao);
      if (loja.comprado) { fechar(); showToast('Obrigado. Está tudo aberto ✦'); } else nota.textContent = falhou;
    };
    fundo.append(novo('h2', '', 'ENTRE MUNDOS COMPLETO'),
      novo('p', '', 'Todos os percursos, os níveis 2 a 4 de Recuperar a calma e as cartas em voz. Pagas uma vez e fica teu.'),
      botao(loja.preco ? `DESBLOQUEAR · ${loja.preco}` : 'DESBLOQUEAR', 'pill gold', () => agir('comprar', 'A compra não foi concluída.')),
      botao('RESTAURAR COMPRA', 'pill', () => agir('restaurar', 'Não encontrámos nenhuma compra.')),
      nota,
      novo('p', 'nota', 'O apoio e os contactos de ajuda são sempre gratuitos.'),
      botao('AGORA NÃO', 'paginas-link', fechar));
    document.querySelector('.app-shell').append(fundo);
  }

  document.addEventListener('rota', async () => {
    await pronto;
    if (!loja.comprado && PAGOS.test(location.hash)) {
      Router.ir('#/caminhos', { substituir: true });
      oferta();
    }
  });
  /* gravar uma carta em voz faz parte da versão completa. Ouvir as já gravadas é sempre livre */
  document.addEventListener('click', (e) => {
    if (!loja.comprado && e.target.closest('[data-modo="falar"]')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      oferta();
    }
  }, true);

  /* os ficheiros para descarregar (cópia, imagem, calendário) vão para a partilha */
  const clicar = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function click() {
    if (this.download && this.href.startsWith('blob:')) {
      const nome = this.download;
      fetch(this.href).then((r) => r.blob()).then((b) => partilhar({ files: [new File([b], nome)] })).catch(() => {});
      return;
    }
    clicar.call(this);
  };

  /* ── Lembrete diário (notificação no próprio iPhone, sem servidor) ── */
  const zona = novo('div', 'hoje-extra');
  const hora = novo('input', 'hora-lembrete');
  hora.type = 'time';
  hora.setAttribute('aria-label', 'Hora do lembrete');
  let guardada = null;
  try { guardada = localStorage.getItem('entreMundos.lembrete'); } catch (e) { /* sem lembrete guardado */ }
  hora.value = guardada || '09:00';
  /* um só botão: o texto e o botão dizem sempre se o lembrete está ligado ou desligado */
  let ligado = guardada;
  const estado = novo('p', 'nota');
  estado.setAttribute('role', 'status');
  const interruptor = botao('', 'pill', () => (ligado ? desligar() : ligar()));
  function mostrar(aviso) {
    estado.textContent = aviso || (ligado ? `Ligado. Todos os dias às ${ligado}.` : 'Desligado. Se quiseres, uma notificação calma por dia.');
    interruptor.textContent = ligado ? 'DESLIGAR' : 'LIGAR';
    interruptor.classList.toggle('gold', !ligado);
  }
  async function ligar() {
    const valor = hora.value;
    const [h, m] = valor.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return;
    if (await pedir('lembrete', { hora: h, minuto: m })) {
      ligado = valor;
      try { localStorage.setItem('entreMundos.lembrete', valor); } catch (e) { /* fica ligado na mesma */ }
      mostrar();
    } else mostrar('Para ligar, autoriza as notificações nas Definições do iPhone.');
  }
  async function desligar() {
    await pedir('semLembrete');
    ligado = null;
    try { localStorage.removeItem('entreMundos.lembrete'); } catch (e) { /* nada a apagar */ }
    mostrar();
  }
  /* mudar a hora com o lembrete ligado atualiza-o logo */
  hora.addEventListener('change', () => { if (ligado) ligar(); });
  mostrar();
  /* atalho discreto no ecrã Hoje, do lado oposto ao do Apoio; abre uma janela pequena */
  const janela = novo('div', 'boas-vindas');
  janela.id = 'lembreteJanela';
  janela.setAttribute('role', 'dialog');
  janela.setAttribute('aria-label', 'Lembrete diário');
  janela.append(novo('h2', '', 'LEMBRETE DIÁRIO'), estado, hora, interruptor,
    botao('FECHAR', 'paginas-link', () => janela.remove()));
  const atalho = botao('☾ LEMBRETE', 'apoio-atalho lembrete-atalho', () => {
    mostrar();
    document.querySelector('.app-shell').append(janela);
  });
  document.getElementById('mensagem').prepend(atalho);
  document.addEventListener('rota', () => janela.remove());

  zona.append(
    botao('ENTRE MUNDOS COMPLETO', 'paginas-link', async () => {
      if ((await actualizar()).comprado) showToast('Já tens a versão completa ✦'); else oferta();
    }));
  document.getElementById('apoio').append(zona);
})();
