# GameDex - Enciclopedia

Pagina de enciclopedia de jogos desenvolvida com HTML5, CSS3 e JavaScript moderno.

## Responsabilidade

Integrante: Responsabilidade 03 - Enciclopedia e API externa.

Arquivos mantidos por esta entrega:

- `enciclopedia.html`
- `css/enciclopedia.css`
- `js/api.js`
- `js/enciclopedia.js`

Este README foi criado para documentar o uso e a integracao da enciclopedia.

## API utilizada

Os dados sao obtidos em tempo real da **CheapShark API**, uma API publica que nao exige token.

Fonte oficial: https://apidocs.cheapshark.com/

Endpoints utilizados:

- Busca por titulo: `https://www.cheapshark.com/api/1.0/games?title=doom&limit=12`
- Ofertas: `https://www.cheapshark.com/api/1.0/deals?pageSize=12&sortBy=Deal%20Rating`
- Detalhes do jogo: `https://www.cheapshark.com/api/1.0/games?id={gameID}`

A API e consultada com `fetch()` e metodo `GET`. As respostas passam por `response.ok` antes da conversao para JSON.

## Funcionalidades

- Catalogo inicial de ofertas reais da CheapShark.
- Pesquisa por nome de jogo.
- Pesquisas rapidas para Carmageddon, Doom, Quake, Tomb Raider, Need for Speed e Half-Life.
- Cards com imagem, titulo, menor preco em USD e identificador do jogo.
- Modal de detalhes com dados efetivamente retornados pela API.
- Link oficial de redirecionamento da CheapShark quando existe uma oferta.
- Indicador de carregamento.
- Estado para busca sem resultados.
- Tratamento de falha de conexao, erro HTTP, JSON invalido e limite de requisicoes.
- Botao Tentar novamente.
- Layout responsivo para desktop, tablet e celular.

## Como executar

1. Abra a pasta `senai-gamedex-api` no VS Code.
2. Instale ou habilite a extensao Live Server.
3. Clique com o botao direito em `enciclopedia.html`.
4. Selecione **Open with Live Server**.

Todos os links de navegacao devem ser mantidos como relativos:

- `./index.html`
- `./jogar.html`
- `./enciclopedia.html`

## Integracao

Esta pagina nao cria nem modifica os arquivos responsaveis pela Home, pela pagina Jogar ou pelo motor 3D.

Pendencias de integracao coletiva:

- Disponibilizar `index.html` e `jogar.html` no projeto coletivo.
- Confirmar o nome da classe ou pasta do Design System oficial do Stitch.
- Integrar o motor 3D fornecido pela equipe sem modificar seus arquivos.
- Validar os links da navegacao depois da integracao das paginas.

## Limites

- A CheapShark pode aplicar limite temporario de requisicoes.
- Imagens externas podem ficar indisponiveis.
- Historias, desenvolvedores, generos, plataformas e anos nao sao inventados quando nao vierem em uma resposta identificavel da fonte.
- Os numeros de preco sao apresentados em USD.

## Dados historicos

Informacoes historicas relacionadas ao Carmageddon devem ser obtidas de fontes identificadas e verificaveis antes de serem adicionadas. Deve-se separar claramente censura, classificacao indicativa e proibicao comercial em cada pais.

## Resultado da entrega

- Arquivos principais implementados.
- Requisicoes GET reais implementadas.
- Pesquisa e carregamento dinamico implementados.
- Modal de detalhes implementado.
- Tratamento de estados de erro implementado.
- Responsividade implementada.
- JS validado com `node --check`.
- A verificacao visual final no Live Server depende da abertura da pagina no navegador.
