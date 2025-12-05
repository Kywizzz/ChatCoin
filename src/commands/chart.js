import { searchToken, getBestPair, getPriceHistory } from '../services/dexscreener.js';
import { formatTokenInfo } from '../utils/format.js';
import { generateSimpleChart } from '../utils/chartAscii.js';

/**
 * Commande !chart <token>
 * Affiche un mini chart ASCII du token
 */
export async function handleChartCommand(query) {
  if (!query || query.trim().length === 0) {
    return '❌ Usage: !chart <token> (ex: !chart bonk)';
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
    
    // Générer le chart ASCII
    const chart = generateSimpleChart(info.price, info.change24h, 15, 5);
    
    return `📈 ${info.symbol} Chart 24h:\n${chart}`;
  } catch (error) {
    console.error('Erreur commande chart:', error);
    return '❌ Erreur lors de la génération du chart. Réessayez plus tard.';
  }
}

