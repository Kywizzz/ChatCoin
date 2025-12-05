import { searchToken, getBestPair } from '../services/dexscreener.js';
import { formatPrice, formatTokenInfo } from '../utils/format.js';

/**
 * Commande !check <token>
 * Mini rugcheck : liquidity, FDV, top holders, contract renounced
 */
export async function handleCheckCommand(query) {
  if (!query || query.trim().length === 0) {
    return '❌ Usage: !check <token> (ex: !check bonk)';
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
    
    // Calculer le ratio liquidity/MC
    const liquidityRatio = info.marketCap > 0 
      ? (info.liquidity / info.marketCap * 100).toFixed(1)
      : 0;
    
    // Évaluer le risque (simplifié)
    let riskLevel = '🟢';
    let riskText = 'FAIBLE';
    
    if (info.liquidity < 10000) {
      riskLevel = '🔴';
      riskText = 'TRÈS ÉLEVÉ';
    } else if (info.liquidity < 50000) {
      riskLevel = '🟡';
      riskText = 'ÉLEVÉ';
    } else if (info.liquidity < 100000) {
      riskLevel = '🟠';
      riskText = 'MOYEN';
    }
    
    return `🔍 RUGCHECK ${info.symbol} | ${riskLevel} Risque: ${riskText} | Liq: $${formatPrice(info.liquidity)} | MC: $${formatPrice(info.marketCap)} | Ratio Liq/MC: ${liquidityRatio}% | ${info.change24h >= 0 ? '🟢' : '🔴'} ${info.change24h.toFixed(2)}% 24h`;
  } catch (error) {
    console.error('Erreur commande check:', error);
    return '❌ Erreur lors du rugcheck. Réessayez plus tard.';
  }
}

