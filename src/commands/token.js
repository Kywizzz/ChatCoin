import { searchToken, getTokenPairs } from '../services/dexscreener.js';
import { formatPrice, formatMarketCap, formatLiquidity, formatChange, formatTokenInfo } from '../utils/format.js';

/**
 * Commande !token <name_or_address>
 * Affiche les infos complètes du token et de ses pairs
 */
export async function handleTokenCommand(query) {
  if (!query || query.trim().length === 0) {
    return '❌ Usage: !token <name_or_address> (ex: !token bonk ou !token solana:EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v)';
  }
  
  try {
    const searchResult = await searchToken(query.trim());
    
    if (!searchResult?.pairs || searchResult.pairs.length === 0) {
      return `❌ Token "${query}" introuvable sur DexScreener`;
    }
    
    const bestPair = searchResult.pairs
      .filter(p => p.liquidity?.usd)
      .sort((a, b) => parseFloat(b.liquidity.usd) - parseFloat(a.liquidity.usd))[0] || searchResult.pairs[0];
    
    const info = formatTokenInfo(bestPair);
    if (!info) {
      return '❌ Erreur lors du formatage des données';
    }
    
    // Compter les pairs
    const pairsCount = searchResult.pairs.length;
    
    return `📊 ${info.symbol} (${info.name}) | Prix: $${formatPrice(info.price)} | MC: $${formatMarketCap(info.marketCap)} | Liq: $${formatLiquidity(info.liquidity)} | Vol 24h: $${formatPrice(info.volume24h)} | 24h: ${formatChange(info.change24h)} | ${pairsCount} pair(s) | Chain: ${info.chain}`;
  } catch (error) {
    console.error('Erreur commande token:', error);
    return '❌ Erreur lors de la récupération des infos token. Réessayez plus tard.';
  }
}

