import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import axios from 'axios';
import { addChannel, removeChannel, getActiveChannels, loadActiveChannels } from './bot.js';
import db from './database.js';
import dashboardRouter from './routes/dashboard.js';
import adminRouter from './routes/admin.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use(express.static('public'));

// Routes
app.use(dashboardRouter);
app.use(adminRouter);

// Variables Twitch OAuth
const TWITCH_CLIENT_ID = process.env.TWITCH_CLIENT_ID;
const TWITCH_CLIENT_SECRET = process.env.TWITCH_CLIENT_SECRET;
const REDIRECT_URI = process.env.TWITCH_REDIRECT_URI || `http://localhost:${PORT}/auth/twitch/callback`;

/**
 * Route d'accueil
 */
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Twitch Memecoin Bot</title>
      <meta charset="utf-8">
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: 50px auto;
          padding: 20px;
          background: #1a1a1a;
          color: #fff;
        }
        h1 { color: #9146ff; }
        .button {
          display: inline-block;
          padding: 12px 24px;
          background: #9146ff;
          color: white;
          text-decoration: none;
          border-radius: 5px;
          margin: 10px 0;
        }
        .button:hover { background: #7c3aed; }
        .info { background: #2a2a2a; padding: 15px; border-radius: 5px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <h1>🤖 Twitch Memecoin Bot</h1>
      <div class="info">
        <p>Ajoutez ce bot à votre chaîne Twitch pour afficher les prix et infos de memecoins directement dans votre chat !</p>
        <p><strong>Commandes disponibles:</strong></p>
        <ul>
          <li><code>!price &lt;token&gt;</code> - Prix, MC, liquidity, variation 24h</li>
          <li><code>!token &lt;token&gt;</code> - Infos complètes du token</li>
          <li><code>!check &lt;token&gt;</code> - Mini rugcheck rapide</li>
          <li><code>!chart &lt;token&gt;</code> - Mini chart ASCII</li>
        </ul>
      </div>
      <a href="/auth/twitch" class="button">🔗 Ajouter le bot à ma chaîne</a>
      <div class="info" style="margin-top: 30px;">
        <p><strong>Chaînes actives:</strong> ${getActiveChannels().length}</p>
      </div>
    </body>
    </html>
  `);
});

/**
 * Route d'authentification Twitch
 */
app.get('/auth/twitch', (req, res) => {
  if (!TWITCH_CLIENT_ID) {
    return res.status(500).send('Configuration Twitch manquante. Vérifiez vos variables d\'environnement.');
  }

  const scopes = 'chat:read chat:edit channel:moderate';
  const authUrl = `https://id.twitch.tv/oauth2/authorize?` +
    `client_id=${TWITCH_CLIENT_ID}&` +
    `redirect_uri=${encodeURIComponent(REDIRECT_URI)}&` +
    `response_type=code&` +
    `scope=${encodeURIComponent(scopes)}`;

  res.redirect(authUrl);
});

/**
 * Callback OAuth Twitch
 */
app.get('/auth/twitch/callback', async (req, res) => {
  const code = req.query.code;
  const error = req.query.error;

  if (error) {
    return res.send(`
      <h1>❌ Erreur d'authentification</h1>
      <p>${error}</p>
      <a href="/">Retour à l'accueil</a>
    `);
  }

  if (!code) {
    return res.status(400).send('Code d\'autorisation manquant');
  }

  try {
    // Échanger le code contre un access token
    const tokenResponse = await axios.post('https://id.twitch.tv/oauth2/token', null, {
      params: {
        client_id: TWITCH_CLIENT_ID,
        client_secret: TWITCH_CLIENT_SECRET,
        code: code,
        grant_type: 'authorization_code',
        redirect_uri: REDIRECT_URI
      }
    });

    const { access_token, refresh_token, expires_in } = tokenResponse.data;

    // Récupérer les infos de l'utilisateur
    const userResponse = await axios.get('https://api.twitch.tv/helix/users', {
      headers: {
        'Authorization': `Bearer ${access_token}`,
        'Client-Id': TWITCH_CLIENT_ID
      }
    });

    const user = userResponse.data.data[0];
    const channelName = user.login;

    // Ajouter la chaîne au bot
    await addChannel(channelName, access_token);

    // Enregistrer dans la DB
    const expiresAt = Date.now() + (expires_in * 1000);
    db.prepare(`
      INSERT OR REPLACE INTO channels (channel_name, access_token, refresh_token, expires_at, is_active)
      VALUES (?, ?, ?, ?, 1)
    `).run(channelName, access_token, refresh_token, expiresAt);

    // Rediriger vers le dashboard
    res.redirect(`/dashboard?channel=${channelName}`);
  } catch (error) {
    console.error('Erreur callback OAuth:', error.response?.data || error.message);
    res.status(500).send(`
      <h1>❌ Erreur</h1>
      <p>Une erreur est survenue lors de l'ajout du bot.</p>
      <p>${error.response?.data?.message || error.message}</p>
      <a href="/">Retour à l'accueil</a>
    `);
  }
});

/**
 * API: Liste des chaînes actives
 */
app.get('/api/channels', (req, res) => {
  try {
    const channels = db.prepare(`
      SELECT channel_name, added_at, is_active 
      FROM channels 
      ORDER BY added_at DESC
    `).all();

    res.json({
      active: getActiveChannels(),
      all: channels
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Retirer une chaîne
 */
app.delete('/api/channels/:channelName', async (req, res) => {
  try {
    const { channelName } = req.params;
    await removeChannel(channelName);
    res.json({ success: true, message: `Chaîne ${channelName} retirée` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Stats des commandes
 */
app.get('/api/stats', (req, res) => {
  try {
    const stats = db.prepare(`
      SELECT 
        command,
        COUNT(*) as count,
        COUNT(DISTINCT channel_name) as channels
      FROM command_stats
      GROUP BY command
      ORDER BY count DESC
    `).all();

    res.json({ stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Toggle channel (utilisateur)
 */
app.post('/api/channels/:channelName/toggle', async (req, res) => {
  try {
    const { channelName } = req.params;
    const channel = db.prepare('SELECT * FROM channels WHERE channel_name = ?').get(channelName);
    
    if (!channel) {
      return res.status(404).json({ error: 'Chaîne non trouvée' });
    }
    
    const newStatus = channel.is_active === 1 ? 0 : 1;
    db.prepare('UPDATE channels SET is_active = ? WHERE channel_name = ?').run(newStatus, channelName);
    
    if (newStatus === 1) {
      await addChannel(channelName, channel.access_token);
    } else {
      await removeChannel(channelName);
    }
    
    res.json({ success: true, is_active: newStatus === 1 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Démarrer le serveur
app.listen(PORT, async () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📡 Chargement des chaînes actives...`);
  
  // Charger les chaînes actives au démarrage
  await loadActiveChannels();
  
  console.log(`✅ Prêt ! Visitez http://localhost:${PORT} pour ajouter le bot à votre chaîne`);
});

