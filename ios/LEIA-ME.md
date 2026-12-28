# App de iPhone

A app web vai guardada dentro de uma app nativa. O site continua igual.

## O que só tu podes fazer
1. **Conta Apple Developer** (99 US$ por ano): developer.apple.com/programs
2. **Contacto público**: um nome e um email para a privacidade e o apoio. Guardar numa linha em `ios/contacto.txt`.
3. **Preço** da versão completa.
4. No App Store Connect: criar a app com o identificador `pt.entremundos.app`, aceitar o acordo de apps pagas, preencher os dados bancários e fiscais e o estatuto de comerciante (UE: os dados de quem vende ficam públicos).
5. Criar a compra descrita em `loja.md`.

## Depois disso
Falta ligar a assinatura da Apple à compilação automática, para enviar para a TestFlight. As chaves ficam nos "Secrets" do GitHub, nunca no código.

## Compilar
Cada envio para o ramo `iphone` compila a app num Mac do GitHub e abre-a num simulador.

## Ainda por experimentar num iPhone verdadeiro
Compra e restauro, lembrete, partilha, gravação de voz, sons, vibração, telefones do ecrã Apoio.
