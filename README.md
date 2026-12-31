# Entre Mundos

Aplicação de orientação diária, reflexão e tranquilidade, em português de Portugal.
PWA em HTML, CSS e JavaScript, sem frameworks, publicada no GitHub Pages.

> **© Todos os direitos reservados.** Este projeto não é de código aberto. Não é permitido copiar
> nem reutilizar o código, os textos, as imagens ou os sons sem autorização. Ver [LICENSE](LICENSE).

## O que existe

- Mensagem do dia, afirmação do dia e check-in emocional
- Livro Oráculo com 1060 frases, favoritos e as últimas páginas abertas
- Pausa: respiração 4-4-6 com 3 ciclos e silêncio com sons
- 7 percursos: Recuperar a calma (7 dias, 4 níveis), Aprender a gostar de mim (7),
  Aprender a deixar ir (7), Encontrar o meu propósito (14), Conhecer-me melhor (14),
  Recomeçar (7) e Regresso a mim (21)
- Cartas escritas ou faladas, com data de abertura, e carta para alguém
- Escrita, com cópia de segurança
- Histórico pessoal
- Contactos de apoio em saúde mental e política de privacidade
- Funciona sem internet depois da primeira abertura (as letras vêm do Google Fonts)

## Dados

Ficam só no telemóvel: `localStorage` (chaves `entreMundos.*`) e a base
IndexedDB `entreMundos.audio`. Nunca mudar uma chave sem migração.

## Desenvolvimento

Servir a pasta (`python3 -m http.server`) e abrir `http://localhost:8000/`.
Com `?dev=1`, em localhost, os percursos permitem abrir o dia seguinte.

Publicação: o GitHub Pages publica o ramo `main`. Ao acrescentar ficheiros,
juntar à lista em `sw.js` e mudar a versão da cache.
