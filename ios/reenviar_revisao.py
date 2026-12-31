"""Volta a enviar para revisão o envio que a Apple devolveu, só depois de confirmar o que lá vai.
Não publica a app: o lançamento tem de estar em manual."""
import json, os, sys, time, urllib.request, urllib.error
import jwt

APP = "6853054309"
VERSAO, COMPILACAO = "1.0", "14"
ENVIO = "8c6c9aa7-ee22-45af-9149-d61bc147b5a8"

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

def envio():
    return pedir("GET", f"/v1/reviewSubmissions/{ENVIO}")["data"]["attributes"]["state"]

def itens():
    return pedir("GET", f"/v1/reviewSubmissions/{ENVIO}/items?include=appStoreVersion&limit=50")["data"]

try:
    v = next(x for x in pedir("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS")["data"]
             if x["attributes"]["versionString"] == VERSAO)
    b = pedir("GET", f"/v1/appStoreVersions/{v['id']}/build")["data"]["attributes"]["version"]
    assert b == COMPILACAO, f"a compilação escolhida é a {b}"
    assert v["attributes"]["releaseType"] == "MANUAL", "o lançamento não está em manual"
    antes, lista = envio(), itens()
    print(f"Envio {antes}; versão {v['attributes']['appStoreState']}; compilação {b}; itens: {[i['attributes']['state'] for i in lista]}", flush=True)
    assert antes == "UNRESOLVED_ISSUES", f"o envio está em {antes}"
    assert len(lista) == 2, f"o envio tem {len(lista)} itens, esperava 2"
    da_app = [i for i in lista if ((i["relationships"].get("appStoreVersion") or {}).get("data") or {}).get("id") == v["id"]]
    assert len(da_app) == 1, "a versão 1.0 não está neste envio"
    if da_app[0]["attributes"]["state"] == "REJECTED":
        pedir("PATCH", f"/v1/reviewSubmissionItems/{da_app[0]['id']}", {"data": {"type": "reviewSubmissionItems", "id": da_app[0]["id"], "attributes": {"resolved": True}}})
    print(f"Itens antes de enviar: {[i['attributes']['state'] for i in itens()]}", flush=True)
    pedir("PATCH", f"/v1/reviewSubmissions/{ENVIO}", {"data": {"type": "reviewSubmissions", "id": ENVIO, "attributes": {"submitted": True}}})
    time.sleep(10)
    v = pedir("GET", f"/v1/appStoreVersions/{v['id']}")["data"]["attributes"]
    print(f"::notice::Envio: {envio()}. Versão: {v['appStoreState']}. Itens: {[i['attributes']['state'] for i in itens()]}. Lançamento: {v['releaseType']}.", flush=True)
except Exception as e:
    print(f"::error::{type(e).__name__}: {e}", flush=True)
    sys.exit(1)
