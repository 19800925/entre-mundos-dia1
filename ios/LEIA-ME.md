# App de iPhone

A app web vai guardada dentro de uma app nativa. O site continua igual.

## O que só tu podes fazer
1. **Conta Apple Developer** (99 US$ por ano): developer.apple.com/programs
2. ~~Contacto público~~ feito: está na página de privacidade.
3. ~~Preço~~ decidido: 9,99 €.
4. No App Store Connect: criar a app com o identificador `pt.entremundos.app`, aceitar o acordo de apps pagas, preencher os dados bancários e fiscais e o estatuto de comerciante (UE: os dados de quem vende ficam públicos).
5. Criar a compra descrita em `loja.md`.

## Depois disso
O envio para a TestFlight está em `.github/workflows/testflight.yml`. Precisa dos Secrets APPLE_TEAM_ID, ASC_KEY_ID, ASC_ISSUER_ID e ASC_KEY_P8 (chave da App Store Connect API com o papel Admin). As chaves ficam nos "Secrets" do GitHub, nunca no código.

## Antes de enviar para a App Store
Tirar `SWIFT_ACTIVE_COMPILATION_CONDITIONS=TESTE_ABERTO` de `testflight.yml` e enviar nova versão. Com ela, tudo fica desbloqueado.

## Compilar
Cada envio para o ramo `iphone` compila a app num Mac do GitHub e abre-a num simulador.

## Ainda por experimentar num iPhone verdadeiro
Compra e restauro, lembrete, partilha, gravação de voz, sons, vibração, telefones do ecrã Apoio.
