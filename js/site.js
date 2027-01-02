/* ══════════════════════════════════
   SITE: a parte paga só existe na app. Dentro da app isto não faz nada
   (lá é o js/nativo.js que trata da compra).
   O que cada pessoa escreveu e concluiu continua guardado e pode ser sempre lido.
══════════════════════════════════ */
const Site = (() => {
  if (window.webkit?.messageHandlers?.em) return { gratuito: false, fechado: () => false, aviso: () => {} };

  /* Os textos pagos não estão no site: só o nível 1 da Calma se abre */
  const fechado = (id) => id !== 'calma' && id !== 'calma-atual';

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
    if (/\/fim\/\d+$/.test(location.hash)) return; /* o encerramento de um percurso já feito */
    const id = /^#\/caminhos\/([a-z0-9-]+)/.exec(location.hash)?.[1];
    if (!id || !fechado(id)) return;
    Router.ir(/^calma[2-4]$/.test(id) ? '#/caminhos/calma' : '#/caminhos', { substituir: true });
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
