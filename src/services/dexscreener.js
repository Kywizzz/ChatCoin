import axios from 'axios';

const API_BASE = process.env.DEXSCREENER_API_BASE || 'https://api.dexscreener.com/latest/dex';

/**
 * Recherche un token par nom ou adresse
 */
export async function searchToken(query) {
  try {
    const response = await axios.get(`${API_BASE}/search?q=${encodeURIComponent(query)}`);
    return response.data;
  } catch (error) {
    console.error('Erreur DexScreener search:', error.message);
    throw error;
  }
}

/**
 * Récupère les infos d'un token par adresse (chain:address)
 */
export async function getTokenInfo(chainAddress) {
  try {
    const response = await axios.get(`${API_BASE}/tokens/${chainAddress}`);
    return response.data;
  } catch (error) {
    console.error('Erreur DexScreener token info:', error.message);
    throw error;
  }
}

/**
 * Récupère les pairs d'un token
 */
export async function getTokenPairs(chainAddress) {
  try {
    const data = await getTokenInfo(chainAddress);
    return data?.pairs || [];
  } catch (error) {
    console.error('Erreur DexScreener pairs:', error.message);
    return [];
  }
}

/**
 * Récupère le meilleur pair (liquidity la plus élevée)
 */
export async function getBestPair(chainAddress) {
  try {
    const pairs = await getTokenPairs(chainAddress);
    if (!pairs || pairs.length === 0) return null;
    
    // Trier par liquidity décroissante
    const sortedPairs = pairs
      .filter(p => p.liquidity && p.liquidity.usd)
      .sort((a, b) => parseFloat(b.liquidity.usd) - parseFloat(a.liquidity.usd));
    
    return sortedPairs[0] || pairs[0];
  } catch (error) {
    console.error('Erreur getBestPair:', error.message);
    return null;
  }
}

/**
 * Récupère l'historique des prix pour un chart
 */
export async function getPriceHistory(chainAddress, hours = 24) {
  try {
    // DexScreener ne fournit pas d'historique direct, on simule avec les données disponibles
    // Pour un vrai historique, il faudrait utiliser une autre API
    const pair = await getBestPair(chainAddress);
    if (!pair) return null;
    
    // Retourner les données du pair actuel
    return {
      current: parseFloat(pair.priceUsd || 0),
      priceChange24h: parseFloat(pair.priceChange?.h24 || 0),
      volume24h: parseFloat(pair.volume?.h24 || 0),
      liquidity: parseFloat(pair.liquidity?.usd || 0)
    };
  } catch (error) {
    console.error('Erreur getPriceHistory:', error.message);
    return null;
  }
}

