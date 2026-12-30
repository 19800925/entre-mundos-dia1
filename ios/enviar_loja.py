"""Envia os textos de ios/loja.md e as capturas de ios/capturas para a ficha da App Store.
Não submete para revisão, não publica e não apaga nada."""
import hashlib, json, os, re, sys, time, urllib.request, urllib.error
import jwt

APP = "6853054309"
LOCAL = "pt-PT"
TIPO = "APP_IPHONE_67"

def pedir(metodo, caminho, corpo=None):
    agora = int(time.time())
    token = jwt.encode({"iss": os.environ["ISSUER"], "iat": agora, "exp": agora + 600, "aud": "appstoreconnect-v1"},
                       os.environ["P8"], algorithm="ES256", headers={"kid": os.environ["KEY_ID"]})
    r = urllib.request.Request("https://api.appstoreconnect.apple.com" + caminho, method=metodo,
                               data=json.dumps(corpo).encode() if corpo else None,
                               headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r, timeout=60) as f:
            t = f.read()
            return json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        erros = "; ".join(x.get("detail", x.get("title", "")) for x in json.loads(e.read() or b"{}").get("errors", []))
        raise RuntimeError(f"{metodo} {caminho.split('?')[0]} -> {e.code} {erros}")

def nota(t): print(t, flush=True)  # o GitHub só mostra 10 avisos: o resumo vai num só

falhas = []
def tentar(nome, f):
    try:
        f(); nota("OK: " + nome)
    except Exception as e:
        falhas.append(nome); print(f"::error::{nome}: {e}", flush=True)

md = open("ios/loja.md", encoding="utf-8").read()
def linha(rotulo):
    return re.search(r"^\*\*" + rotulo + r":\*\* (.+)$", md, re.M).group(1).strip()
descricao = md.split("**Descrição:**", 1)[1].split("**URL de privacidade:**", 1)[0].strip()
privacidade = linha("URL de privacidade")
apoio = linha("URL de apoio").split()[0]

versoes = pedir("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS")["data"]
versao = next(v for v in versoes if v["attributes"]["appStoreState"] == "PREPARE_FOR_SUBMISSION")
locais = pedir("GET", f"/v1/appStoreVersions/{versao['id']}/appStoreVersionLocalizations")["data"]
loc = next((l for l in locais if l["attributes"]["locale"] == LOCAL), None)
nota("Línguas da versão: " + ", ".join(l["attributes"]["locale"] for l in locais))
if not loc:
    loc = pedir("POST", "/v1/appStoreVersionLocalizations", {"data": {"type": "appStoreVersionLocalizations",
        "attributes": {"locale": LOCAL},
        "relationships": {"appStoreVersion": {"data": {"type": "appStoreVersions", "id": versao["id"]}}}}})["data"]

for campo, valor in [("description", descricao), ("keywords", linha("Palavras-chave")),
                     ("promotionalText", linha("Texto promocional")), ("supportUrl", apoio)]:
    tentar(campo, lambda: pedir("PATCH", f"/v1/appStoreVersionLocalizations/{loc['id']}",
        {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"], "attributes": {campo: valor}}}))

def ficha():
    infos = pedir("GET", f"/v1/apps/{APP}/appInfos")["data"]
    info = next((i for i in infos if i["attributes"].get("appStoreState") == "PREPARE_FOR_SUBMISSION"), infos[0])
    ls = pedir("GET", f"/v1/appInfos/{info['id']}/appInfoLocalizations")["data"]
    l = next(l for l in ls if l["attributes"]["locale"] == LOCAL)
    pedir("PATCH", f"/v1/appInfoLocalizations/{l['id']}", {"data": {"type": "appInfoLocalizations", "id": l["id"],
        "attributes": {"subtitle": linha("Subtítulo"), "privacyPolicyUrl": privacidade}}})
tentar("subtítulo e ligação de privacidade", ficha)

conjuntos = pedir("GET", f"/v1/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets")["data"]
conj = next((c for c in conjuntos if c["attributes"]["screenshotDisplayType"] == TIPO), None)
if not conj:
    conj = pedir("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets",
        "attributes": {"screenshotDisplayType": TIPO},
        "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"]}}}}})["data"]
existentes = {s["attributes"]["fileName"] for s in pedir("GET", f"/v1/appScreenshotSets/{conj['id']}/appScreenshots")["data"]}

def captura(nome):
    dados = open("ios/capturas/" + nome, "rb").read()
    s = pedir("POST", "/v1/appScreenshots", {"data": {"type": "appScreenshots",
        "attributes": {"fileName": nome, "fileSize": len(dados)},
        "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": conj["id"]}}}}})["data"]
    for op in s["attributes"]["uploadOperations"]:
        r = urllib.request.Request(op["url"], method=op["method"], data=dados[op["offset"]:op["offset"] + op["length"]],
                                   headers={h["name"]: h["value"] for h in op["requestHeaders"]})
        urllib.request.urlopen(r, timeout=120).read()
    pedir("PATCH", f"/v1/appScreenshots/{s['id']}", {"data": {"type": "appScreenshots", "id": s["id"],
        "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(dados).hexdigest()}}})

for i in range(1, 7):
    nome = f"loja-{i}.png"
    if nome in existentes:
        nota(nome + " já lá estava")
    else:
        tentar(nome, lambda: captura(nome))

time.sleep(60)
finais = pedir("GET", f"/v1/appScreenshotSets/{conj['id']}/appScreenshots")["data"]
estado = ", ".join(f"{s['attributes']['fileName']}={(s['attributes'].get('assetDeliveryState') or {}).get('state')}" for s in finais)

try:
    r = pedir("GET", "/v2/inAppPurchases/6854077054/appStoreReviewScreenshot").get("data")
    extra = "Captura de revisão da compra: " + (r["attributes"].get("fileName", "existe") if r else "VAZIA")
except Exception as e:
    extra = f"Captura de revisão da compra: {e}"
print(f"::notice::Na ficha: {estado}. {extra}", flush=True)
sys.exit(1 if falhas else 0)
