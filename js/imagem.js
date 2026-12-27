/* Partilhar a frase do oráculo como imagem 1080×1920 */
(() => {
  const botao = document.getElementById('imagemBtn');
  const pergaminho = new Image();

  async function desenhar(frase) {
    if (!pergaminho.src) pergaminho.src = 'pergaminho.webp';
    await pergaminho.decode().catch(() => {});
    await document.fonts.ready;
    const tela = document.createElement('canvas');
    tela.width = 1080;
    tela.height = 1920;
    const c = tela.getContext('2d');
    c.fillStyle = '#070b1f';
    c.fillRect(0, 0, 1080, 1920);
    c.textAlign = 'center';
    c.fillStyle = '#c9a84c';
    c.font = "600 76px 'Cinzel', serif";
    c.fillText('ENTRE MUNDOS', 540, 230);
    c.fillStyle = '#e6d5a3';
    c.fillRect(90, 420, 900, 1180);
    if (pergaminho.naturalWidth) c.drawImage(pergaminho, 90, 420, 900, 1180);
    c.fillStyle = '#241d45';
    c.font = "italic 500 68px 'Cormorant Garamond', serif";
    const linhas = [''];
    frase.split(' ').forEach((p) => {
      const tentativa = `${linhas[linhas.length - 1]} ${p}`.trim();
      if (c.measureText(tentativa).width > 700 && linhas[linhas.length - 1]) linhas.push(p);
      else linhas[linhas.length - 1] = tentativa;
    });
    linhas.forEach((l, i) => c.fillText(l, 540, 1010 - ((linhas.length - 1) * 46) + i * 92));
    c.fillStyle = '#c9a84c';
    c.font = "40px 'Cinzel', serif";
    c.fillText('✦', 540, 1760);
    return new Promise((ok) => tela.toBlob(ok, 'image/png'));
  }

  botao.addEventListener('click', async () => {
    const blob = await desenhar(document.getElementById('oracleText').textContent);
    if (!blob) { showToast('Não foi possível criar a imagem'); return; }
    const ficheiro = new File([blob], 'entre-mundos.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [ficheiro] })) {
      try { await navigator.share({ files: [ficheiro] }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = ficheiro.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
})();
