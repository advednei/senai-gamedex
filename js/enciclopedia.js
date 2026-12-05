"use strict";

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const quickSearch = document.querySelector(".quick-search");
const statusRegion = document.querySelector("#status-region");
const gameGrid = document.querySelector("#game-grid");
const dialog = document.querySelector("#game-dialog");
const dialogBody = document.querySelector("#dialog-body");
const dialogClose = document.querySelector("#dialog-close");

let currentQuery = "";
let activeRequest = 0;

const localFallbacks = {
  carmageddon: "assets/carmageddon.jpeg",
  doom: "assets/doom.jpeg",
  quake: "assets/quake.jpeg"
};

function setLoading() {
  statusRegion.textContent = "";
  gameGrid.replaceChildren();
  for (let index = 0; index < 6; index += 1) {
    const skeleton = document.createElement("div");
    skeleton.className = "loading-card";
    skeleton.setAttribute("aria-hidden", "true");
    gameGrid.append(skeleton);
  }
}

function isSafeExternalUrl(value) {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch (error) {
    return false;
  }
}

function formatUsd(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(number);
}

function getFallback(title) {
  const normalized = String(title).toLowerCase();
  if (normalized.includes("carmageddon")) return localFallbacks.carmageddon;
  if (normalized.includes("doom")) return localFallbacks.doom;
  if (normalized.includes("quake")) return localFallbacks.quake;
  return null;
}

function renderMessage(title, detail = "", canRetry = false) {
  statusRegion.replaceChildren();
  gameGrid.replaceChildren();
  const wrapper = document.createElement("div");
  wrapper.className = "status-message";
  const block = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = title;
  block.append(heading);
  if (detail) {
    const paragraph = document.createElement("span");
    paragraph.textContent = detail;
    block.append(paragraph);
  }
  if (canRetry) {
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "retry-button";
    retry.textContent = "Tentar novamente";
    retry.addEventListener("click", () => loadCatalog(currentQuery));
    block.append(retry);
  }
  wrapper.append(block);
  statusRegion.append(wrapper);
}

function getErrorPresentation(error) {
  if (error.message === "CONNECTION_ERROR") return ["Falha de conexão", "Não foi possível acessar a CheapShark. Verifique sua conexão.", true];
  if (error.message === "RATE_LIMIT") return ["Limite de requisições", "A CheapShark limitou temporariamente as consultas. Aguarde um momento.", true];
  if (error.message.startsWith("HTTP_")) return [`Erro HTTP ${error.message.replace("HTTP_", "")}`, "A API respondeu com uma falha.", true];
  if (error.message === "INVALID_JSON") return ["Resposta inválida", "A API não retornou JSON interpretável.", true];
  return ["Erro inesperado", "Não foi possível concluir a consulta.", true];
}

function createImage(imageWrap, image, title) {
  let source = image;
  if (typeof source !== "string" || !isSafeExternalUrl(source)) source = getFallback(title);

  if (!source) {
    imageWrap.classList.add("is-fallback");
    return;
  }

  const img = document.createElement("img");
  img.className = "game-image";
  img.alt = `Imagem de ${title}`;
  img.loading = "lazy";
  if (isSafeExternalUrl(source)) img.referrerPolicy = "no-referrer";
  img.src = source;
  img.addEventListener("error", () => {
    const fallback = getFallback(title);
    if (fallback && img.src !== new URL(fallback, document.baseURI).href) {
      img.src = fallback;
      return;
    }
    img.remove();
    imageWrap.classList.add("is-fallback");
  });
  imageWrap.append(img);
}

function normalizeGame(game) {
  return {
    gameId: game.gameID || game.gameId || null,
    title: game.external || game.title || game.gameName || game.name || "Título indisponível",
    image: game.thumb || game.image || null,
    cheapest: game.cheapest ?? game.salePrice ?? game.price ?? null,
    retailPrice: game.normalPrice ?? game.retailPrice ?? null,
    dealId: game.cheapestDealID || game.dealID || null,
    steamAppId: game.steamAppID || null
  };
}

function renderGames(games) {
  statusRegion.textContent = "";
  gameGrid.replaceChildren();
  if (!Array.isArray(games) || games.length === 0) {
    renderMessage("Nenhum jogo encontrado", "Tente outro título ou use uma pesquisa rápida.");
    return;
  }

  for (const rawGame of games) {
    const game = normalizeGame(rawGame);
    const card = document.createElement("article");
    card.className = "game-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "game-image-wrap";
    createImage(imageWrap, game.image, game.title);

    const body = document.createElement("div");
    body.className = "game-card-body";
    const title = document.createElement("h2");
    title.textContent = game.title;

    const meta = document.createElement("div");
    meta.className = "game-meta";
    const price = document.createElement("span");
    const formattedPrice = formatUsd(game.cheapest);
    price.textContent = formattedPrice ? `Menor preço: ${formattedPrice} USD` : "Preço não informado";
    price.className = formattedPrice ? "price" : "";
    const id = document.createElement("span");
    id.textContent = game.gameId ? `ID do jogo: ${game.gameId}` : "ID do jogo não informado";
    meta.append(price, id);

    const details = document.createElement("button");
    details.type = "button";
    details.className = "card-action";
    details.textContent = "Detalhes";
    details.addEventListener("click", () => openDetails(game));

    body.append(title, meta, details);
    card.append(imageWrap, body);
    gameGrid.append(card);
  }
}

async function openDetails(game) {
  dialogBody.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "detail-item";
  loading.textContent = "Carregando detalhes...";
  dialogBody.append(loading);
  if (typeof dialog.showModal === "function") dialog.showModal();

  let detail = null;
  try {
    if (game.gameId) detail = await CheapSharkAPI.getGame(game.gameId);
  } catch (error) {
    detail = null;
  }
  renderDialog(game, detail);
}

function createDetailItem(label, value) {
  const item = document.createElement("div");
  item.className = "detail-item";
  const labelElement = document.createElement("span");
  labelElement.textContent = label;
  const valueElement = document.createElement("strong");
  valueElement.textContent = value;
  item.append(labelElement, valueElement);
  return item;
}

function renderDialog(game, detail) {
  dialogBody.replaceChildren();
  const info = detail && detail.info ? detail.info : {};
  const title = info.title || game.title;
  const image = info.thumb || game.image;
  const deals = Array.isArray(detail && detail.deals) ? detail.deals : [];
  const firstDeal = deals[0] || null;

  const header = document.createElement("div");
  header.className = "dialog-header";
  const imageWrap = document.createElement("div");
  createImage(imageWrap, image, title);
  const headingWrap = document.createElement("div");
  const heading = document.createElement("h2");
  heading.id = "dialog-title";
  heading.textContent = title;
  const source = document.createElement("p");
  source.textContent = "Fonte: CheapShark API";
  headingWrap.append(heading, source);
  header.append(imageWrap, headingWrap);

  const grid = document.createElement("div");
  grid.className = "dialog-grid";
  grid.append(createDetailItem("ID do jogo", game.gameId ? String(game.gameId) : "Não informado"));
  const currentPrice = formatUsd(game.cheapest);
  grid.append(createDetailItem("Menor preço atual", currentPrice ? `${currentPrice} USD` : "Não informado"));

  if (detail && detail.cheapestPriceEver && detail.cheapestPriceEver.price !== undefined) {
    const ever = formatUsd(detail.cheapestPriceEver.price);
    if (ever) grid.append(createDetailItem("Menor preço registrado", `${ever} USD`));
  }
  if (firstDeal) {
    const offer = formatUsd(firstDeal.price);
    const retail = formatUsd(firstDeal.retailPrice);
    if (offer) grid.append(createDetailItem("Preço da oferta", `${offer} USD`));
    if (retail) grid.append(createDetailItem("Preço normal", `${retail} USD`));
  }
  if (game.steamAppId) grid.append(createDetailItem("Steam App ID", String(game.steamAppId)));

  const dealId = firstDeal ? firstDeal.cheapestDealID || firstDeal.dealID : game.dealId;
  if (dealId) {
    const linkUrl = `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(dealId)}`;
    if (isSafeExternalUrl(linkUrl)) {
      const link = document.createElement("a");
      link.className = "offer-link";
      link.href = linkUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Ver oferta oficial";
      grid.append(link);
    }
  }

  dialogBody.append(header, grid);
}

async function loadCatalog(query = "") {
  const requestId = ++activeRequest;
  currentQuery = query;
  setLoading();
  try {
    const games = query ? await CheapSharkAPI.searchGames(query, 12) : await CheapSharkAPI.getDeals(12);
    if (requestId !== activeRequest) return;
    const normalized = query ? games : games.map((game) => ({
      gameID: game.gameID,
      external: game.title,
      thumb: game.thumb,
      cheapest: game.salePrice,
      normalPrice: game.normalPrice,
      dealID: game.dealID,
      steamAppID: game.steamAppID
    }));
    renderGames(normalized);
  } catch (error) {
    if (requestId !== activeRequest) return;
    const presentation = getErrorPresentation(error);
    renderMessage(presentation[0], presentation[1], presentation[2]);
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    loadCatalog("");
    return;
  }
  loadCatalog(query);
});

quickSearch.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-title]");
  if (!button) return;
  document.querySelectorAll(".quick-button").forEach((item) => item.classList.toggle("active", item === button));
  searchInput.value = button.dataset.title;
  loadCatalog(button.dataset.title);
});

dialogClose.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

loadCatalog("");
