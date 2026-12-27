/* Contactos de apoio em saúde mental: abre o ecrã e volta ao anterior */
(() => {
  const ecra = document.getElementById('apoio');
  let anterior = 'mensagem';
  document.querySelectorAll('[data-apoio]').forEach((b) => b.addEventListener('click', () => {
    anterior = document.querySelector('.screen.active')?.id || 'mensagem';
    document.querySelectorAll('.screen').forEach((e) => e.classList.remove('active'));
    ecra.classList.add('active');
    ecra.scrollTop = 0;
  }));
  document.getElementById('apoioVoltar').addEventListener('click', () => {
    document.querySelectorAll('.screen').forEach((e) => e.classList.toggle('active', e.id === anterior));
  });
})();
