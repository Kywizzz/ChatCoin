/**
 * Formate un nombre avec séparateurs de milliers
 */
export function formatNumber(num, decimals = 2) {
  if (!num && num !== 0) return 'N/A';
  const numValue = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(numValue)) return 'N/A';
  
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(numValue);
}

/**
 * Formate un prix en format court (K, M, B)
 */
export function formatPrice(price) {
  if (!price && price !== 0) return 'N/A';
  const num = typeof price === 'string' ? parseFloat(price) : price;
  if (isNaN(num)) return 'N/A';
  
  if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
  return num.toFixed(8);
}

/**
 * Formate une variation en pourcentage avec couleur
 */
export function formatChange(change) {
  if (!change && change !== 0) return 'N/A';
  const num = typeof change === 'string' ? parseFloat(change) : change;
  if (isNaN(num)) return 'N/A';
  
  const sign = num >= 0 ? '+' : '';
  const color = num >= 0 ? '🟢' : '🔴';
  return `${color} ${sign}${num.toFixed(2)}%`;
}

/**
 * Formate la market cap
 */
export function formatMarketCap(mc) {
  if (!mc && mc !== 0) return 'N/A';
  return formatPrice(mc);
}

/**
 * Formate la liquidity
 */
export function formatLiquidity(liq) {
  if (!liq && liq !== 0) return 'N/A';
  return formatPrice(liq);
}

/**
 * Formate les données d'un token pour l'affichage
 */
export function formatTokenInfo(pair) {
  if (!pair) return null;
  
  const price = parseFloat(pair.priceUsd || 0);
  const mc = parseFloat(pair.fdv || pair.marketCap || 0);
  const liquidity = parseFloat(pair.liquidity?.usd || 0);
  const change24h = parseFloat(pair.priceChange?.h24 || 0);
  const volume24h = parseFloat(pair.volume?.h24 || 0);
  
  return {
    name: pair.baseToken?.name || 'Unknown',
    symbol: pair.baseToken?.symbol || '?',
    address: pair.baseToken?.address || 'N/A',
    price: price,
    marketCap: mc,
    liquidity: liquidity,
    change24h: change24h,
    volume24h: volume24h,
    chain: pair.chainId || 'unknown',
    pairAddress: pair.pairAddress || 'N/A'
  };
}

