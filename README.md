<h1 align="center">Gamboa Ocean</h1>

<p align="center">
<strong>
	Plataforma de cartografia em tempo e espaço do projeto Cartografia de Conflitos — Gamboa.
	Adaptada do <a href="https://github.com/bellingcat/ukraine-timemap">ukraine-timemap</a> (Bellingcat),
	por sua vez derivado do <a href="https://github.com/forensic-architecture/timemap">TimeMap</a> (Forensic Architecture).
</strong>
</p>
<br>

## Desenvolvimento
* `npm install` para instalar as dependências
* crie um arquivo `.env.local` na raiz com o token público do Mapbox: `VITE_MAPBOX_TOKEN=pk....` (esse arquivo não vai para o git)
* ajuste as configurações em [config.js](config.js)
* `npm run dev` para rodar localmente
* `npm run build` para gerar os arquivos estáticos em `build/`

## Publicação (GitHub Pages)

A cada push na branch `dev`, o GitHub Actions monta o site (`npm run build`) e publica no GitHub Pages ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)). Isso precisa ser configurado uma vez, nas configurações do repositório no GitHub:

* **Settings → Pages → Source:** "GitHub Actions";
* **Settings → Secrets and variables → Actions:** um secret `MAPBOX_TOKEN` com o token público do Mapbox.

O build usa caminhos relativos (`base: "./"` no [vite.config.js](vite.config.js)), então a pasta `build/` funciona em qualquer endereço: no GitHub Pages ou copiada para o servidor de uma instituição.

## Configurações

<details>
<summary>Documentação do <a href="config.js">config.js</a></summary>

* `SERVER_ROOT` - endereço base dos dados
* `XXXX_EXT` - caminho dos JSONs de eventos, fontes e associações (em `public/data`)
* `DATE_FMT` e `TIME_FMT` - formato de data/hora dos eventos
* `store.app.language` - idioma inicial da interface: `"pt-BR"` ou `"en-US"` (botões PT / ENG). Os textos da interface ficam em [src/common/data/copy.json](src/common/data/copy.json); os conteúdos dos eventos e popups não são traduzidos
* `store.app.map` - vista inicial do mapa e limites de zoom
* `USE_DOWNLOAD` e `USE_ASSOCIATIONS` - mostram os botões de download e de filtros (hoje desligados)
* `store.app.timeline` - intervalos da timeline, níveis de zoom e intervalo inicial
* `store.ui.tiles` - estilos do Mapbox usados como mapa base (padrão e satélite)
* `store.ui.colors` e `store.ui.maxNumOfColors` - cores aplicadas aos filtros selecionados

</details>

## Eventos

Os eventos ficam em [public/data/events.json](public/data/events.json). Cada um aparece na timeline como um quadradinho com o seu código. Ao clicar nele:

* as camadas listadas em `camadas` aparecem no mapa. Camadas de eventos não acionados ficam ocultas; as que nenhum evento lista (mapa base, `bens-tombados`…) não mudam;
* se `MOVE_MAP_ON_EVENT_SELECT` estiver `true` no `config.js`, o mapa vai para a `vista` (hoje está `true`);
* a **barra multimídia** ("Informações sobre o evento", à direita) abre se o evento tiver `titulo` ou `multimidia`. Com vários eventos acionados, ela mostra o último acionado que tenha conteúdo; ao desacioná-lo, volta ao anterior.

Se o evento não tiver `multimidia`, a barra mostra no topo "Evento: " seguido do `titulo` (ou do código, se não houver `titulo`). Com `multimidia`, os títulos vêm do próprio conteúdo: o primeiro bloco de texto começa com `## 2016` e `### **Evento 1:** nome do evento`.

### Template das informações do evento

O **Evento 1** é o modelo para o conteúdo da barra multimídia. Todos os eventos (menos os `fixo`) já têm em `multimidia` estes 6 blocos de texto, na mesma ordem, com as seções vazias para preencher:

1. `## ano` e `### **Evento N:** título do evento`
2. `<u>Contextualização do evento</u>`
3. `<u>Natureza do impacto e impacto na Gamboa</u>`
4. `<u>Tags do Impacto</u>` (tags separadas por `; `)
5. `<u>Relação com outros eventos</u>` (um parágrafo por evento relacionado: `E1 (2016 – PDDU): ...`)
6. `<u>Links de documentos, Mapas, Fotos e Vídeos</u>` (lista de links: `- [texto](https://...)`)

O texto de cada seção vai no mesmo bloco, depois do título sublinhado e de `\n\n`. Imagens, vídeos, áudios e links entram como blocos próprios (`imagem`, `video`, `audio`, `link`) logo depois do bloco 6. Ao dar um `titulo` a um evento, escreva-o também no bloco 1.

Vários eventos podem ficar acionados ao mesmo tempo: cada clique aciona o evento ou, se ele já estiver acionado, desaciona. As camadas de todos os eventos acionados aparecem juntas, e cada uma só sai quando o seu evento é desacionado. Com `MOVE_MAP_ON_EVENT_SELECT` ligado, o mapa vai para a `vista` do evento que acabou de ser acionado; ao desacionar, fica onde está. Os eventos acionados ficam com a borda vermelha.

O X da barra multimídia só recolhe a barra: os eventos e as camadas continuam acionados. Ela fica recolhida até a seleção mudar ou até você clicar na aba dela.

```json
{
  "id": "E1",
  "titulo": "PDDU - Gamboa Zeis V + Parque Marinho + Área de Borda Marítima T4",
  "description": "",
  "date": "3/15/2016",
  "latitude": "",
  "longitude": "",
  "associations": [],
  "sources": [],
  "camadas": ["nome-da-camada-no-mapbox", "outra-camada"],
  "vista": { "lat": -12.986, "lng": -38.522, "zoom": 16.5 },
  "multimidia": [
    { "tipo": "texto", "titulo": "Título", "conteudo": "Texto com **negrito** e [links](https://...)" },
    { "tipo": "imagem", "src": "midia/e1/foto.jpg", "legenda": "Legenda" },
    { "tipo": "video", "src": "https://www.youtube.com/watch?v=...", "legenda": "Legenda" },
    { "tipo": "audio", "src": "midia/e1/entrevista.mp3", "legenda": "Legenda" },
    { "tipo": "link", "url": "https://...", "texto": "Texto do link" }
  ]
}
```

* `date` segue o formato `M/D/AAAA` (mês/dia/ano). Só o ano define a coluna na timeline; a data define a ordem dentro do ano.
* `camadas` são os nomes (IDs) das camadas no estilo do Mapbox Studio. Deixe essas camadas **ocultas** no Studio. Um nome que não existe no estilo gera um aviso no console do navegador.
* Os campos `titulo`, `camadas`, `vista` e `multimidia` são opcionais.
* `camadas_opcionais`: camadas de `camadas` que podem ser desligadas na seção **Camadas** da caixinha do canto superior esquerdo, que aparece enquanto o evento está acionado. Cada item é `{ "id": "nome-da-camada", "nome": "Texto", "nome_en": "Text" }`, ou `{ "ids": ["camada-1", "camada-2"], "nome": ..., "nome_en": ... }` para um quadradinho que liga e desliga várias camadas juntas (Áreas de Pesca). Todas começam ligadas.
* `vistas_opcionais`: vistas para escolher na seção **Vistas** da mesma caixinha, uma de cada vez; o mapa voa até a escolhida. Cada item é `{ "nome": "Visão ...", "nome_en": "... view", "lat": ..., "lng": ..., "zoom": ... }`; a primeira vem marcada ao acionar o evento.
* Com um único evento `fixo` (Áreas de Pesca), o quadradinho da coluna fixa aciona o evento direto, sem abrir balões.
* Versão em inglês: `titulo_en` e `multimidia_en` têm a mesma estrutura de `titulo` e `multimidia` e aparecem quando a interface está em EN. Na multimídia em inglês, as seções são *Event background*, *Nature of the impact and impact on Gamboa*, *Impact tags*, *Relationship with other events* e *Links to documents, maps, photos and videos*, e o bloco 1 é `### **Event N:** title`. Sem a versão em inglês, o evento aparece em português nos dois idiomas. Ao mudar um texto em português, lembre de atualizar o `_en`.
* `"fixo": true` tira o evento dos anos e mostra o quadradinho à esquerda da timeline, separado por uma linha pontilhada (é o caso do mapa `P`). Ele ainda precisa de uma `date` dentro do intervalo da timeline, mas ela não muda a posição.
* A `vista` respeita os limites do mapa no `config.js` (`minZoom` e `maxBounds`): um zoom menor que `minZoom` ou um ponto fora de `maxBounds` é ajustado.
* `video` aceita arquivo (`.mp4`) ou link do YouTube/Vimeo.
* Textos: `**negrito**`, `<u>sublinhado</u>`, parágrafos separados por `\n\n`, linhas começando com `- ` viram lista.
* Arquivos de mídia vão em `public/midia/` e são referenciados **sem a barra inicial** (`midia/e1/foto.jpg`), para funcionar também no GitHub Pages.

## Popups

Textos que aparecem num quadradinho ao clicar numa feição do mapa ficam em [public/data/popups.json](public/data/popups.json):

```json
{
  "zeis-5[id=5]": "Texto só para a feição da camada zeis-5 com Feature ID 5",
  "savam-apcp[CODIGO=ABC]": "Texto para as feições cujo atributo CODIGO é ABC",
  "savam-apcp[CODIGO=ABC][AREA=10]": "Várias condições: todas precisam valer",
  "zeis-5": "Texto para qualquer outra feição da camada zeis-5",
  "apcp-2016": {
    "titulo": "Aparece em negrito",
    "descricao": "Aparece abaixo do título, em letra normal"
  }
}
```

* O valor pode ser um texto ou um objeto com `titulo` (em negrito) e `descricao` (abaixo, sem negrito). Os dois são opcionais: com a `descricao` vazia, o balão mostra só o título.
* Versão em inglês: `titulo_en` e `descricao_en`, mostrados com a interface em EN. Sem eles, o balão aparece em português nos dois idiomas. Ao mudar um texto em português, lembre de atualizar o `_en`.
* Camadas que não aparecem no arquivo não têm balão.

* A chave é o nome da camada no Mapbox, seguido de condições opcionais `[atributo=valor]`.
* `id` é o **Feature ID** da feição no Mapbox. Ao subir os dados, o Mapbox transforma o atributo `id` do shapefile no Feature ID. Os outros nomes são atributos da tabela da feição.
* Se mais de uma regra servir para a mesma feição, vale a que tem mais condições.
* O texto aceita formatação simples: `**negrito**`, links e parágrafos separados por `\n\n`.
* Só dá para clicar em camadas visíveis. O cursor vira uma mãozinha em cima de feições que têm texto.
* Com `debug: true` no `config.js`, cada clique no mapa mostra no console do navegador (F12) a camada, o Feature ID e os atributos da feição clicada, para ajudar a escrever as regras.

## Licença
Ver [LICENSE.md](LICENSE.md).
