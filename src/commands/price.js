import { searchToken, getBestPair } from '../services/dexscreener.js';
import { formatPrice, formatMarketCap, formatLiquidity, formatChange, formatTokenInfo } from '../utils/format.js';

/**
 * Commande !price <token>
 * Affiche le prix, MC, liquidity et variation 24h
 */
export async function handlePriceCommand(query) {
  if (!query || query.trim().length === 0) {
    return '❌ Usage: !price <token> (ex: !price bonk ou !price solana:EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v)';
  }
  
  try {
    // Rechercher le token
    const searchResult = await searchToken(query.trim());
    
    if (!searchResult?.pairs || searchResult.pairs.length === 0) {
      return `❌ Token "${query}" introuvable sur DexScreener`;
    }
    
    // Prendre le meilleur pair (liquidity la plus élevée)
    const bestPair = searchResult.pairs
      .filter(p => p.liquidity?.usd)
      .sort((a, b) => parseFloat(b.liquidity.usd) - parseFloat(a.liquidity.usd))[0] || searchResult.pairs[0];
    
    const info = formatTokenInfo(bestPair);
    if (!info) {
      return '❌ Erreur lors du formatage des données';
    }
    
    return `💰 ${info.symbol} (${info.name}) | Prix: $${formatPrice(info.price)} | MC: $${formatMarketCap(info.marketCap)} | Liq: $${formatLiquidity(info.liquidity)} | 24h: ${formatChange(info.change24h)}`;
  } catch (error) {
    console.error('Erreur commande price:', error);
    return '❌ Erreur lors de la récupération du prix. Réessayez plus tard.';
  }
}

