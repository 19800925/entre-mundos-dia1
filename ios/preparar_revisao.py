"""Troca a compilação da versão 1.0 e atualiza as Notas para a revisão.
Não submete para revisão, não responde à Apple, não publica e não apaga nada.
Os registos do GitHub são públicos: não mostrar notas nem contactos."""
import json, os, sys, time, urllib.request, urllib.error
import jwt

APP = "6853054309"
VERSAO, COMPILACAO = "1.0", "14"
EDITAVEL = {"PREPARE_FOR_SUBMISSION", "REJECTED", "METADATA_REJECTED", "DEVELOPER_REJECTED", "INVALID_BINARY"}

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

notas = open("ios/notas_revisao.txt", encoding="utf-8").read().strip()
assert len(notas) <= 4000, "notas demasiado longas"

def compilacao(v):
    b = pedir("GET", f"/v1/appStoreVersions/{v['id']}/build").get("data")
    return b["attributes"]["version"] if b else "nenhuma"

try:
    v = next(x for x in pedir("GET", f"/v1/apps/{APP}/appStoreVersions?filter[platform]=IOS")["data"]
             if x["attributes"]["versionString"] == VERSAO)
    estado = v["attributes"]["appStoreState"]
    antes = compilacao(v)
    print(f"Versão {VERSAO}: estado {estado}, compilação {antes}, lançamento {v['attributes'].get('releaseType')}", flush=True)
    assert estado in EDITAVEL, f"a versão está em {estado} e não deve ser alterada"
    b = pedir("GET", f"/v1/builds?filter[app]={APP}&filter[version]={COMPILACAO}&filter[preReleaseVersion.platform]=IOS")["data"]
    assert len(b) == 1, f"encontradas {len(b)} compilações {COMPILACAO}"
    assert b[0]["attributes"]["processingState"] == "VALID" and not b[0]["attributes"]["expired"], "compilação ainda não está pronta"
    if antes != COMPILACAO:
        pedir("PATCH", f"/v1/appStoreVersions/{v['id']}/relationships/build", {"data": {"type": "builds", "id": b[0]["id"]}})
    depois = compilacao(v)
    assert depois == COMPILACAO, f"a compilação ficou {depois}"
    d = pedir("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")["data"]
    pedir("PATCH", f"/v1/appStoreReviewDetails/{d['id']}", {"data": {"type": "appStoreReviewDetails", "id": d["id"], "attributes": {"notes": notas}}})
    lidas = pedir("GET", f"/v1/appStoreVersions/{v['id']}/appStoreReviewDetail")["data"]["attributes"]["notes"] or ""
    assert lidas.strip() == notas, "as notas guardadas não coincidem"
    print(f"::notice::Compilação {antes} -> {depois}. Notas guardadas ({len(notas)} caracteres). Encriptação: {b[0]['attributes'].get('usesNonExemptEncryption')}. Nada foi submetido.", flush=True)
except Exception as e:
    print(f"::error::{type(e).__name__}: {e}", flush=True)
    sys.exit(1)
