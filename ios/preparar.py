#!/usr/bin/env python3
"""Copia a app web para ios/www e guarda os tipos de letra lá dentro."""
import pathlib, re, shutil, subprocess, sys

raiz = pathlib.Path(__file__).resolve().parent.parent
www = raiz / "ios" / "www"
shutil.rmtree(www, ignore_errors=True)
www.mkdir()
for nome in ["index.html", "privacidade.html", "css", "js", "data", "sounds", "assets"]:
    origem = raiz / nome
    (shutil.copytree if origem.is_dir() else shutil.copy)(origem, www / nome)
for padrao in ["*.webp", "*.png"]:
    for f in raiz.glob(padrao):
        shutil.copy(f, www / f.name)

LETRAS = ("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500"
          "&family=Cinzel:wght@400;600&family=Dancing+Script:wght@500;700&display=swap")
AGENTE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"

def buscar(url):
    return subprocess.check_output(["curl", "-fsSL", "--retry", "3", "-A", AGENTE, url])

if "--sem-letras" not in sys.argv:
    (www / "fonts").mkdir()
    css = buscar(LETRAS).decode()
    for i, url in enumerate(sorted(set(re.findall(r"url\((https://[^)]+)\)", css)))):
        nome = f"letra{i}.woff2"
        (www / "fonts" / nome).write_bytes(buscar(url))
        css = css.replace(url, nome)
    (www / "fonts" / "letras.css").write_text(css, encoding="utf-8")

for f in [www / "index.html", www / "privacidade.html"]:
    html = f.read_text(encoding="utf-8")
    html = re.sub(r"\s*<link[^>]*fonts\.googleapis\.com[^>]*>", "", html)
    html = html.replace("</head>", '<link rel="stylesheet" href="fonts/letras.css">\n</head>')
    f.write_text(html, encoding="utf-8")

# Na app as letras vão incluídas e há compras e notificações: o texto de privacidade reflete isso
p = www / "privacidade.html"
texto = p.read_text(encoding="utf-8")
antigo = re.search(r"<h2>Serviços de terceiros</h2>\s*<p>.*?</p>", texto, re.S)
assert antigo, "secção 'Serviços de terceiros' não encontrada"
novo = """<h2>Compras e notificações</h2>
<p>A compra da versão completa é feita pela Apple; não recebemos os teus dados de pagamento. O lembrete diário é criado no próprio iPhone, sem servidores.</p>
<p>A aplicação não carrega conteúdos de terceiros. As cartas que envias por ligação abrem num site alojado no GitHub Pages, que recebe dados técnicos do pedido, como o endereço IP.</p>"""
contacto = raiz / "ios" / "contacto.txt"
if contacto.exists():
    novo += f"\n<h2>Contacto</h2>\n<p>{contacto.read_text(encoding='utf-8').strip()}</p>"
p.write_text(texto.replace(antigo.group(0), novo), encoding="utf-8")
print("ios/www pronto")
