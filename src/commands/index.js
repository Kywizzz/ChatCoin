import { handlePriceCommand } from './price.js';
import { handleTokenCommand } from './token.js';
import { handleCheckCommand } from './check.js';
import { handleChartCommand } from './chart.js';

/**
 * Gère toutes les commandes du bot
 */
export async function handleCommand(command, args, channelName) {
  const query = args.join(' ').trim();
  
  switch (command.toLowerCase()) {
    case 'price':
      return await handlePriceCommand(query);
    
    case 'token':
      return await handleTokenCommand(query);
    
    case 'check':
      return await handleCheckCommand(query);
    
    case 'chart':
      return await handleChartCommand(query);
    
    case 'help':
      return '📖 Commandes: !price <token> | !token <token> | !check <token> | !chart <token> | Ou utilisez directement !<adresse> pour le prix';
    
    default:
      // Si la commande n'est pas reconnue et qu'il y a des arguments, essayer !price
      if (query && query.length > 0) {
        return await handlePriceCommand(query);
      }
      return null;
  }
}

/**
 * Liste des commandes disponibles
 */
export const COMMANDS = ['price', 'token', 'check', 'chart', 'help'];

