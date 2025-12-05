/**
 * Génère un mini chart ASCII à partir de données de prix
 */
export function generateChart(prices, width = 20, height = 6) {
  if (!prices || prices.length === 0) {
    return '📊 Pas de données disponibles';
  }
  
  const validPrices = prices.filter(p => p && !isNaN(p) && p > 0);
  if (validPrices.length === 0) {
    return '📊 Pas de données valides';
  }
  
  const min = Math.min(...validPrices);
  const max = Math.max(...validPrices);
  const range = max - min || 1;
  
  // Normaliser les prix
  const normalized = validPrices.map(p => Math.round(((p - min) / range) * (height - 1)));
  
  // Créer la grille
  const grid = Array(height).fill(null).map(() => Array(width).fill(' '));
  
  // Tracer les points
  const step = Math.max(1, Math.floor(validPrices.length / width));
  for (let x = 0; x < width; x++) {
    const idx = Math.min(x * step, validPrices.length - 1);
    const y = normalized[idx];
    const row = height - 1 - y;
    
    if (row >= 0 && row < height) {
      // Utiliser différents caractères selon la position
      if (x === 0) grid[row][x] = '┌';
      else if (x === width - 1) grid[row][x] = '┐';
      else if (row === height - 1) grid[row][x] = '─';
      else grid[row][x] = '█';
    }
  }
  
  // Convertir en string
  const chartLines = grid.map(row => row.join(''));
  const currentPrice = validPrices[validPrices.length - 1];
  const firstPrice = validPrices[0];
  const change = ((currentPrice - firstPrice) / firstPrice) * 100;
  
  const chart = chartLines.join('\n');
  const info = `Prix: $${currentPrice.toFixed(8)} | Variation: ${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
  
  return `\n${chart}\n${info}`;
}

/**
 * Génère un chart simple avec des données simulées
 */
export function generateSimpleChart(currentPrice, change24h, width = 15, height = 5) {
  // Simuler des points de prix basés sur la variation
  const points = [];
  const basePrice = currentPrice / (1 + change24h / 100);
  
  for (let i = 0; i < width; i++) {
    const progress = i / (width - 1);
    const simulatedChange = change24h * progress;
    const price = basePrice * (1 + simulatedChange / 100);
    points.push(price);
  }
  
  return generateChart(points, width, height);
}

