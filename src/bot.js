import tmi from 'tmi.js';
import db from './database.js';
import { handleCommand } from './commands/index.js';

// Map pour stocker les clients Twitch par chaîne
const clients = new Map();

/**
 * Crée et connecte un client Twitch pour une chaîne
 */
async function createClientForChannel(channelName, accessToken) {
  const client = new tmi.Client({
    options: { debug: false },
    connection: {
      secure: true,
      reconnect: true,
      maxReconnectAttempts: Infinity,
      reconnectInterval: 2000
    },
    identity: {
      username: process.env.BOT_USERNAME || 'memecoin_bot',
      password: `oauth:${accessToken}`
    },
    channels: [channelName]
  });

  // Gestion des messages
  client.on('message', async (channel, tags, message, self) => {
    if (self) return; // Ignorer les messages du bot
    
    const channelName = channel.replace('#', '');
    
    // Log pour débogage (optionnel, peut être retiré en production)
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${channelName}] ${tags.username}: ${message}`);
    }
    
    // Détecter les commandes
    if (message.startsWith('!')) {
      const parts = message.slice(1).split(' ');
      let command = parts[0];
      let args = parts.slice(1);
      
      // Détection automatique : si ça ressemble à une adresse de token ou un nom de token
      // et que ce n'est pas une commande connue, utiliser !price par défaut
      const isTokenAddress = command.startsWith('0x') && command.length >= 40;
      const isTokenName = command.length > 0 && !['price', 'token', 'check', 'chart', 'help'].includes(command.toLowerCase());
      
      if ((isTokenAddress || isTokenName) && args.length === 0) {
        // C'est probablement un token, utiliser !price par défaut
        args = [command];
        command = 'price';
      }
      
      try {
        const response = await handleCommand(command, args, channelName);
        
        if (response) {
          // Enregistrer la commande dans les stats
          try {
            db.prepare(`
              INSERT INTO command_stats (channel_name, command, token)
              VALUES (?, ?, ?)
            `).run(channelName, command, args.join(' ') || null);
          } catch (err) {
            console.error('Erreur enregistrement stats:', err);
          }
          
          // Envoyer la réponse
          client.say(channel, response);
        }
      } catch (error) {
        console.error(`Erreur commande ${command} sur ${channelName}:`, error);
      }
    }
  });

  // Gestion des erreurs
  client.on('disconnected', (reason) => {
    console.log(`Bot déconnecté de ${channelName}:`, reason);
  });

  client.on('reconnect', () => {
    console.log(`Bot reconnecté à ${channelName}`);
  });

  // Connecter le client
  try {
    await client.connect();
    console.log(`✅ Bot connecté à la chaîne: ${channelName}`);
    return client;
  } catch (error) {
    console.error(`❌ Erreur connexion à ${channelName}:`, error);
    throw error;
  }
}

/**
 * Charge toutes les chaînes actives depuis la DB et les connecte
 */
export async function loadActiveChannels() {
  try {
    const channels = db.prepare(`
      SELECT channel_name, access_token 
      FROM channels 
      WHERE is_active = 1
    `).all();

    console.log(`📡 Chargement de ${channels.length} chaîne(s) active(s)...`);

    for (const channel of channels) {
      try {
        const client = await createClientForChannel(channel.channel_name, channel.access_token);
        clients.set(channel.channel_name, client);
      } catch (error) {
        console.error(`Erreur chargement chaîne ${channel.channel_name}:`, error);
      }
    }

    console.log(`✅ ${clients.size} chaîne(s) connectée(s)`);
  } catch (error) {
    console.error('Erreur chargement des chaînes:', error);
  }
}

/**
 * Ajoute une nouvelle chaîne et connecte le bot
 */
export async function addChannel(channelName, accessToken) {
  try {
    // Vérifier si la chaîne existe déjà
    const existing = db.prepare(`
      SELECT * FROM channels WHERE channel_name = ?
    `).get(channelName);

    if (existing) {
      // Mettre à jour le token
      db.prepare(`
        UPDATE channels 
        SET access_token = ?, is_active = 1 
        WHERE channel_name = ?
      `).run(accessToken, channelName);
    } else {
      // Insérer la nouvelle chaîne
      db.prepare(`
        INSERT INTO channels (channel_name, access_token, is_active)
        VALUES (?, ?, 1)
      `).run(channelName, accessToken);
    }

    // Si un client existe déjà, le déconnecter
    if (clients.has(channelName)) {
      const oldClient = clients.get(channelName);
      await oldClient.disconnect();
      clients.delete(channelName);
    }

    // Créer et connecter le nouveau client
    const client = await createClientForChannel(channelName, accessToken);
    clients.set(channelName, client);

    return true;
  } catch (error) {
    console.error(`Erreur ajout chaîne ${channelName}:`, error);
    throw error;
  }
}

/**
 * Retire une chaîne et déconnecte le bot
 */
export async function removeChannel(channelName) {
  try {
    // Désactiver dans la DB
    db.prepare(`
      UPDATE channels SET is_active = 0 WHERE channel_name = ?
    `).run(channelName);

    // Déconnecter le client
    if (clients.has(channelName)) {
      const client = clients.get(channelName);
      await client.disconnect();
      clients.delete(channelName);
      console.log(`✅ Bot déconnecté de ${channelName}`);
    }

    return true;
  } catch (error) {
    console.error(`Erreur retrait chaîne ${channelName}:`, error);
    throw error;
  }
}

/**
 * Obtient la liste des chaînes actives
 */
export function getActiveChannels() {
  return Array.from(clients.keys());
}

// Si le fichier est exécuté directement, charger les chaînes
if (import.meta.url === `file://${process.argv[1]}`) {
  loadActiveChannels().catch(console.error);
}

