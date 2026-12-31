/* ══════════════════════════════════
   SITE: a parte paga só existe na app. Dentro da app isto não faz nada
   (lá é o js/nativo.js que trata da compra).
   Quem já tinha começado um percurso pode acabá-lo e rever tudo o que fez.
══════════════════════════════════ */
const Site = (() => {
  if (window.webkit?.messageHandlers?.em) return { gratuito: false, fechado: () => false, aviso: () => {} };

  const LISTA = 'entreMundos.jaComecados.v1';
  const ler = (chave) => {
    try { return JSON.parse(localStorage.getItem(chave) || 'null'); } catch (e) { return null; }
  };
  const nivelCalma = (id) => (/^calma[2-4]$/.test(id) ? ler(`entreMundos.caminho${id.slice(5)}.v1`) : null);
  const progresso = (id) => nivelCalma(id) || (ler('entreMundos.biblioteca.v1') || {})[id] || {};
  const comecou = (e) => !!(e.inicio || e.feitos?.length || e.historico?.length || Object.keys(e.tarefa || {}).length);

  /* Na primeira visita depois desta mudança, regista o que cada pessoa já tinha começado */
  let comecados = ler(LISTA);
  if (!Array.isArray(comecados)) {
    comecados = ['calma2', 'calma3', 'calma4', ...Object.keys(ler('entreMundos.biblioteca.v1') || {})].filter((id) => comecou(progresso(id)));
    try { localStorage.setItem(LISTA, JSON.stringify(comecados)); } catch (e) { /* volta a ver na próxima visita */ }
  }

  function fechado(id) {
    if (id === 'calma' || id === 'calma-atual' || comecados.includes(id)) return false;
    /* dias já concluídos (por exemplo, repostos de uma cópia) também dão acesso */
    const e = progresso(id);
    return !(e.feitos?.length || e.historico?.length);
  }

  function aviso() {
    document.getElementById('versaoCompleta')?.remove();
    const fundo = document.createElement('div');
    fundo.id = 'versaoCompleta';
    fundo.className = 'boas-vindas';
    fundo.setAttribute('role', 'dialog');
    fundo.setAttribute('aria-label', 'Versão completa');
    const novo = (tag, classe, texto) => {
      const el = document.createElement(tag);
      el.className = classe;
      el.textContent = texto;
      return el;
    };
    const fechar = novo('button', 'pill gold', 'ESTÁ BEM');
    fechar.addEventListener('click', () => fundo.remove());
    fundo.append(novo('h2', '', 'EM BREVE NA APP'),
      novo('p', '', 'Todos os percursos, os níveis 2 a 4 de Recuperar a calma e as cartas em voz fazem parte da versão completa.'),
      novo('p', 'nota', 'O apoio e os contactos de ajuda são sempre gratuitos.'), fechar);
    document.querySelector('.app-shell').append(fundo);
    fechar.focus();
  }

  /* Um endereço aberto diretamente também não passa */
  document.addEventListener('rota', () => {
    const id = /^#\/caminhos\/([a-z0-9-]+)/.exec(location.hash)?.[1];
    if (!id || !fechado(id)) return;
    let destino = '#/caminhos';
    if (/^calma[2-4]$/.test(id)) { /* volta ao nível mais alto que está aberto */
      let n = Number(id.slice(5)) - 1;
      while (n > 1 && fechado(`calma${n}`)) n -= 1;
      destino = `#/caminhos/calma${n > 1 ? n : ''}`;
    }
    Router.ir(destino, { substituir: true });
    aviso();
  });

  /* Gravar em voz é da versão completa. Ouvir o que já foi gravado é sempre livre,
     e uma gravação que ficou a meio ainda se pode acabar */
  let aMeio = false;
  document.addEventListener('DOMContentLoaded', () => {
    AUDIO.ler('rascunho').then((r) => { aMeio = !!r; }).catch(() => {});
  });
  document.addEventListener('click', (e) => {
    if (aMeio || !e.target.closest('[data-modo="falar"]')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    aviso();
  }, true);

  return { gratuito: true, fechado, aviso };
})();
