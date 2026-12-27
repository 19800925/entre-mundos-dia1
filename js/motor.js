/* ══════════════════════════════════
   REGRAS DOS PERCURSOS: as mesmas para a Calma e para a Biblioteca.
   Cada um continua a guardar o progresso no formato de sempre.
══════════════════════════════════ */
const Motor = (() => {
  const ESCRITA = 'entreMundos.escrita.v1';
  const hoje = () => new Date().toDateString();

  /* Um dia novo por cada dia. Os dias já feitos podem sempre rever-se */
  function aberto(i, feitos, voltou) {
    const n = feitos.length;
    if (i < n) return true;
    return i === n && !!(window.EM_TESTE_LIVRE || voltou || feitos[n - 1] !== hoje());
  }

  const reflexaoValida = (texto) => texto.trim().length >= 3;

  /* Novo progresso depois de concluir um dia. Só o último dia entra no histórico */
  function concluir(estado, total) {
    const feitos = [...estado.feitos, hoje()];
    const inicio = estado.inicio || feitos[0];
    const fim = feitos.length === total;
    const historico = fim
      ? [{ inicio, fim: hoje(), ...(estado.volta === undefined ? {} : { volta: estado.volta }) }, ...estado.historico]
      : estado.historico;
    return { feitos, inicio, historico, fim };
  }

  /* Guarda a reflexão junto dos textos da Escrita da Alma.
     Devolve o registo, null se não havia nada para guardar, ou false se falhar */
  function guardarReflexao(encontrar, novoRegisto, pergunta, resposta) {
    let textos;
    try { textos = JSON.parse(localStorage.getItem(ESCRITA) || '[]'); } catch (e) { return false; }
    if (!Array.isArray(textos)) return false;
    let t = textos.find(encontrar);
    const agora = Date.now();
    if (!t) {
      if (!resposta.trim()) return null;
      t = { ...novoRegisto(agora), criado: agora };
      textos.push(t);
    }
    t.texto = `${pergunta}\n\n${resposta}`;
    t.alterado = agora;
    try { localStorage.setItem(ESCRITA, JSON.stringify(textos)); } catch (e) { return false; }
    return t;
  }

  return { hoje, aberto, reflexaoValida, concluir, guardarReflexao };
})();
