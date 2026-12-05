"use strict";

(function exposeCheapSharkAPI(global) {
  const API_BASE = "https://www.cheapshark.com/api/1.0";

  async function requestJson(url) {
    let response;

    try {
      response = await fetch(url, { method: "GET", headers: { Accept: "application/json" } });
    } catch (error) {
      throw new Error("CONNECTION_ERROR");
    }

    if (response.status === 429) throw new Error("RATE_LIMIT");
    if (!response.ok) throw new Error(`HTTP_${response.status}`);

    try {
      return await response.json();
    } catch (error) {
      throw new Error("INVALID_JSON");
    }
  }

  function searchGames(title, limit = 12) {
    const params = new URLSearchParams({ title: title.trim(), limit: String(limit) });
    return requestJson(`${API_BASE}/games?${params.toString()}`);
  }

  function getDeals(limit = 12) {
    const params = new URLSearchParams({ pageSize: String(limit), sortBy: "Deal Rating" });
    return requestJson(`${API_BASE}/deals?${params.toString()}`);
  }

  function getGame(gameId) {
    const params = new URLSearchParams({ id: String(gameId) });
    return requestJson(`${API_BASE}/games?${params.toString()}`);
  }

  global.CheapSharkAPI = Object.freeze({ searchGames, getDeals, getGame });
})(window);
