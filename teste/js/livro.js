/* ══════════════════════════════════
   LIVRO ORÁCULO (abre o livro e mostra uma página ao acaso)
══════════════════════════════════ */
(() => {
  const ecra = document.getElementById('oraculo');
  const livro = document.getElementById('livro');

  function fechar() {
    ecra.querySelectorAll('.capa-a-abrir').forEach((c) => c.getAnimations().forEach((a) => a.cancel()));
    ecra.classList.add('fechado');
  }

  /* Tocar na página vira a folha, que se enrola como papel, e mostra a mensagem seguinte */
  const pagina = ecra.querySelector('.oracle-card');
  const texto = pagina.querySelector('p');
  const DURACAO = 1400;
  let aVirar = false;

  const tela = (w, h, k) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * k);
    c.height = Math.ceil(h * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    return [c, g];
  };

  const pergaminho = new Image();
  pergaminho.src = 'pergaminho.webp';

  function folhaDePapel(g, w, h) {
    if (pergaminho.complete && pergaminho.naturalWidth) { g.drawImage(pergaminho, 0, 0, w, h); return; }
    g.fillStyle = '#e3cd98';
    g.fillRect(0, 0, w, h);
  }

  /* Desenha a página tal como está no ecrã, com a mensagem atual */
  function desenharFrente(g, w, h) {
    folhaDePapel(g, w, h);
    const estilo = getComputedStyle(texto);
    g.font = `${estilo.fontStyle} ${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
    g.fillStyle = estilo.color;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const linhas = [''];
    texto.textContent.split(' ').forEach((palavra) => {
      const junta = `${linhas[linhas.length - 1]} ${palavra}`.trim();
      if (g.measureText(junta).width > texto.clientWidth + 1 && linhas[linhas.length - 1]) linhas.push(palavra);
      else linhas[linhas.length - 1] = junta;
    });
    const altura = parseFloat(estilo.lineHeight) || 35;
    const meio = texto.offsetTop - pagina.offsetTop + texto.offsetHeight / 2;
    linhas.forEach((l, i) => g.fillText(l, w / 2, meio + (i - (linhas.length - 1) / 2) * altura));
  }

  function animarFolha() {
    const w = pagina.offsetWidth;
    const h = pagina.offsetHeight;
    const k = Math.min(window.devicePixelRatio || 1, 2);
    const mx = Math.round(w * 0.6);
    const my = 70;

    const [frente, gf] = tela(w, h, k);
    desenharFrente(gf, w, h);
    /* o verso: papel um pouco mais escuro, com a tinta a transparecer */
    const [verso, gv] = tela(w, h, k);
    folhaDePapel(gv, w, h);
    gv.globalCompositeOperation = 'source-atop';
    gv.fillStyle = 'rgba(120,85,35,0.16)';
    gv.fillRect(0, 0, w, h);
    gv.globalAlpha = 0.07;
    gv.translate(w, 0);
    gv.scale(-1, 1);
    gv.drawImage(frente, 0, 0, w, h);

    const [ecraFolha, g] = tela(w + mx * 2, h + my * 2, k);
    ecraFolha.className = 'folha-a-virar';
    ecraFolha.setAttribute('aria-hidden', 'true');
    Object.assign(ecraFolha.style, {
      left: `${pagina.offsetLeft - mx}px`, top: `${pagina.offsetTop - my}px`,
      width: `${w + mx * 2}px`, height: `${h + my * 2}px`,
    });

    /* A dobra é inclinada (o canto de baixo levanta primeiro). Para a desenhar lisa,
       rodamos a página, cortamo-la em fatias verticais e voltamos a rodar. */
    const inclina = 0.16;
    const D = Math.ceil(Math.hypot(w, h)) + 4;
    const rodar = (fonte, espelho) => {
      const [c, gc] = tela(D, D, k);
      gc.translate(D / 2, D / 2);
      gc.rotate(espelho ? inclina : -inclina);
      gc.drawImage(fonte, -w / 2, -h / 2, w, h);
      return c;
    };
    const frenteR = rodar(frente, false);
    const versoR = rodar(verso, true);
    const [camada, gl] = tela(w + mx * 2, h + my * 2, k);

    const passo = 1.5;
    const raio = w * 0.12;
    const ini = D / 2 + (w * Math.cos(inclina) + h * Math.sin(inclina)) / 2;
    const fim = D / 2 - w * 1.25;
    let inicio = null;

    function quadro(agora) {
      if (inicio === null) inicio = agora;
      const t = Math.min((agora - inicio) / DURACAO, 1);
      const suave = 0.5 - Math.cos(Math.PI * t) / 2;
      const f = ini - suave * (ini - fim);

      /* a folha: parte ainda direita, parte enrolada e verso */
      gl.clearRect(0, 0, w + mx * 2, h + my * 2);
      gl.save();
      gl.translate(mx + w / 2, my + h / 2);
      gl.rotate(inclina);
      gl.translate(-D / 2, -D / 2);
      for (let sx = 0; sx < D; sx += passo) {
        const d = sx - f;
        let px = sx;
        let ang = 0;
        if (d > 0) {
          ang = Math.min(d / raio, Math.PI);
          px = d < Math.PI * raio ? f + raio * Math.sin(ang) : f - (d - Math.PI * raio);
        }
        const zoom = 1 + (raio * (1 - Math.cos(ang))) / 1100;
        const alto = D * zoom;
        const py = (D - alto) / 2;
        const costas = ang > Math.PI / 2;
        const largura = Math.max(Math.abs(Math.cos(ang)) * passo, 0.6) + 0.6;
        const x = costas ? px - largura + 0.6 : px;
        const origem = costas ? D - sx - passo : sx;
        if (origem >= 0 && origem + passo <= D) {
          gl.globalCompositeOperation = 'source-over';
          gl.drawImage(costas ? versoR : frenteR, origem * k, 0, passo * k, D * k, x, py, largura, alto);
          if (ang > 0) {
            /* luz e sombra na curva do papel */
            const escuro = costas ? 0.2 * (1 + Math.cos(ang)) + 0.03 : 0.3 * (1 - Math.cos(ang));
            const brilho = 0.3 * Math.max(0, 1 - Math.abs(ang - 2.3) * 1.6);
            gl.globalCompositeOperation = 'source-atop';
            gl.fillStyle = brilho > 0.02 ? `rgba(255,250,230,${brilho * 0.25})` : `rgba(60,38,8,${escuro * 0.3})`;
            gl.fillRect(x, py, largura, alto);
          }
        }
      }
      gl.restore();

      g.clearRect(0, 0, w + mx * 2, h + my * 2);
      g.globalAlpha = t > 0.85 ? Math.max(0, (1 - t) / 0.15) : 1;
      /* sombra que a folha levantada deita sobre a página seguinte */
      g.save();
      g.beginPath();
      g.rect(mx, my, w, h);
      g.clip();
      g.translate(mx + w / 2, my + h / 2);
      g.rotate(inclina);
      g.translate(-D / 2, -D / 2);
      const x = f + raio;
      const s = g.createLinearGradient(x - raio, 0, x + 50, 0);
      s.addColorStop(0, `rgba(40,25,5,${0.4 * Math.min(suave * 6, 1)})`);
      s.addColorStop(1, 'rgba(40,25,5,0)');
      g.fillStyle = s;
      g.fillRect(x - raio, 0, raio + 50, D);
      g.restore();
      g.drawImage(camada, 0, 0, w + mx * 2, h + my * 2);

      if (t < 1) requestAnimationFrame(quadro);
      else { ecraFolha.remove(); aVirar = false; }
    }

    quadro(performance.now());
    inicio = null;
    pagina.parentNode.append(ecraFolha);
  }

  function virar() {
    if (aVirar) return;
    aVirar = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTimeout(() => { aVirar = false; }, 250);
    } else {
      animarFolha();
    }
    document.getElementById('newOracleBtn').click();
    setTimeout(() => window.registarPagina(texto.textContent), 400);
  }

  pagina.addEventListener('click', virar);
  pagina.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); virar(); }
  });

  /* A capa abre por cima da própria página, que já tem a mensagem: não há página em branco */
  function abrir() {
    if (!ecra.classList.contains('fechado')) return;
    /* vibração: no Android por aqui; no iPhone vem do interruptor tocado com o dedo */
    if (navigator.vibrate) navigator.vibrate(18);
    const antes = livro.querySelector('.livro-capa').getBoundingClientRect();
    /* nova página: usa o mesmo sorteio do Oráculo, sem repetições seguidas */
    document.getElementById('newOracleBtn').click();
    texto.textContent = frases[oraculoShuffled[oraculoIndex]];
    ecra.classList.remove('fechado');
    ecra.scrollTo({ top: 0 });
    window.registarPagina(texto.textContent);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const depois = pagina.getBoundingClientRect();
    const capa = document.createElement('img');
    capa.src = 'capa-livro.webp';
    capa.alt = '';
    capa.className = 'capa-a-abrir';
    Object.assign(capa.style, {
      left: `${pagina.offsetLeft}px`, top: `${pagina.offsetTop}px`,
      width: `${pagina.offsetWidth}px`, height: `${pagina.offsetHeight}px`,
    });
    pagina.parentNode.append(capa);
    pagina.classList.add('com-luz');
    aVirar = true;
    ecra.classList.add('a-abrir-livro');
    /* A página e a capa crescem juntas, do tamanho do livro para o da página,
       para a página nunca aparecer maior por trás da capa */
    const folhas = pagina.parentNode;
    folhas.style.transformOrigin = `${pagina.offsetLeft}px ${pagina.offsetTop}px`;
    const noLivro = `translate(${antes.left - depois.left}px, ${antes.top - depois.top}px) scale(${antes.width / depois.width}, ${antes.height / depois.height})`;
    const tempo = { duration: 1100, easing: 'cubic-bezier(.4,.1,.4,1)' };
    const crescer = folhas.animate([
      { transform: noLivro },
      { transform: 'none', offset: 0.6 },
      { transform: 'none' },
    ], tempo);
    const animacao = capa.animate([
      { transform: 'rotateY(0deg)', opacity: 1 },
      { transform: 'rotateY(-60deg)', opacity: 1, offset: 0.6 },
      { transform: 'rotateY(-105deg)', opacity: 0 },
    ], { ...tempo, fill: 'forwards' });
    const acabar = () => { ecra.classList.remove('a-abrir-livro'); crescer.cancel(); capa.remove(); pagina.classList.remove('com-luz'); aVirar = false; };
    animacao.onfinish = acabar;
    animacao.oncancel = acabar;
  }

  livro.addEventListener('click', abrir);
  document.getElementById('livroToque').addEventListener('change', abrir);

  /* O livro está fechado sempre que se entra no separador Oráculo */
  document.querySelector('.nav-item[data-tab="oraculo"]').addEventListener('click', fechar);
})();
