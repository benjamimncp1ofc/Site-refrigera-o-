# Edu Frio Refrigeração — site recuperado

> **Versão do repositório (Site-refrigera-o-):** o conector do GitHub não envia
> arquivos binários (PNG, woff2), então nesta versão as imagens vão embutidas
> em base64 em `assets/js/resources/` e as fontes embutidas no `index.html`
> (o site funciona direto na Vercel, sem build). Para restaurar os PNGs e
> fontes originais no computador: `node scripts/restaurar-assets.js` — e a
> versão do `index.html` com arquivos separados está em
> `source/index-com-assets-separados.html`. O arquivo original empacotado
> baixado do site publicado ficou no ZIP entregue ao Benjamin.

Recuperado em 13/12/2026 a partir do site publicado:
https://edufriorefrigeracao2.vercel.app/

O site publicado era um **arquivo único empacotado** (bundle) de 7,6 MB: HTML, imagens, fontes e JavaScript estavam todos dentro dele, em base64. Eu desempacotei tudo e reorganizei como um projeto normal, pronto para subir de novo no GitHub e na Vercel.

## Como publicar de novo

1. Crie um repositório novo no GitHub (ex.: `edufrio-refrigeracao`).
2. Envie **todo o conteúdo desta pasta** para o repositório (o `index.html` tem que ficar na raiz).
3. Na Vercel: **Add New → Project**, escolha o repositório e clique em **Deploy**. Não precisa configurar nada: é site estático, sem build.

Para testar no computador/celular antes, abra a pasta com um servidor local simples. Não abra o `index.html` direto pelo arquivo (`file://`), porque o site carrega os arquivos da pasta `assets/` e o navegador pode bloquear.

## Estrutura

```
index.html                  ← o site desempacotado, funcionando (interface + animações)
assets/
  images/                   ← 9 imagens originais em PNG (logo, capa e serviços)
    logo-edufrio.png
    hero.png                ← foto grande da capa (1672x941)
    instalacao.png
    manutencao.png
    comercial.png
    camara-fria.png
    pecas.png
    assistencia.png
    equipe.png
  js/
    dc-runtime.js           ← motor que monta a página (formato x-dc)
    image-slot.js           ← componente das fotos
    lucide.min.js           ← ícones
    react.production.min.js
    react-dom.production.min.js
  fonts/                    ← fontes Cormorant Garamond e Jost (woff2)
source/                     ← material para editar/consultar
  interface-x-dc.html       ← só a interface (HTML + estilos inline)
  componente-logica.js      ← só a lógica/animações (scroll, intro, parallax etc.)
  props.json                ← configurações editáveis (WhatsApp, cor de destaque, movimento)
  textos-do-site.txt        ← todos os textos do site, em ordem
  cores-e-fontes.txt        ← paleta e fontes encontradas no código
  template-original-com-uuids.html  ← template como estava dentro do bundle
  manifest-inventario.json  ← inventário de todos os arquivos (tamanho, hash, dimensões)
  ext-resources.json        ← mapa original de recursos do bundle
original/
  index-bundled-original.html  ← arquivo exato baixado do site publicado (backup fiel)
```

## Onde editar

- **Textos, seções e layout:** direto no `index.html`, dentro da tag `<x-dc>...</x-dc>`. Os estilos são inline (`style="..."`) em cada elemento.
- **WhatsApp, mensagem, cor de destaque, intro e intensidade do movimento:** no atributo `data-props` da tag `<script type="text/x-dc">` no final do `index.html` (resumo em `source/props.json`).
  - WhatsApp atual: `559891717286`
  - Mensagem atual: "Olá, Edu Frio! Gostaria de solicitar um orçamento."
  - Cor de destaque atual: `#E4C79C` (dourado)
- **Trocar uma foto:** substitua o arquivo em `assets/images/` mantendo o mesmo nome, ou troque o caminho no mapa `window.__resources` no topo do `index.html`.
- **Animações/lógica:** script `text/x-dc` no final do `index.html` (cópia separada em `source/componente-logica.js`).

## O que foi recuperado (tudo que estava no ar)

- Interface completa: intro com logo, capa, serviços (6), sobre/por que escolher, seção "conforto em movimento", números, como funciona (4 passos), contato e rodapé.
- 9 imagens originais em PNG, sem recompressão (mesmos bytes do site publicado).
- Fontes Cormorant Garamond e Jost em woff2.
- JavaScript completo: lógica do componente, runtime, ícones Lucide, React e ReactDOM.
- Links: WhatsApp `wa.me/559891717286`, telefone e Instagram `@edufrio_ma`.

## Limites honestos da recuperação

- O **histórico do repositório antigo** (commits, branches) não existe no site publicado, então não dá para recuperar. Este projeto é o ponto de partida novo.
- Não havia `package.json`/build no site publicado: ele já era um HTML estático empacotado. Por isso o projeto recuperado também é estático, sem build.
- `favicon.ico`, `robots.txt` e `sitemap.xml` retornavam 404 no site publicado — ou seja, não existiam. Se quiser, dá para criar depois.
- O título da aba não existia no original; adicionei `Edu Frio Refrigeração` no `index.html` recuperado (o original intacto está em `original/`).
- Conferir: o telefone aparece escrito como "(98) 9171-7286" no site, mas o WhatsApp é 98 **9**9171-7286. Mantive como estava; vale corrigir o texto.
