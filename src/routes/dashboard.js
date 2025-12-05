import express from 'express';
import db from '../database.js';
import { getActiveChannels } from '../bot.js';

const router = express.Router();

/**
 * Page dashboard utilisateur
 */
router.get('/dashboard', async (req, res) => {
  const channelName = req.query.channel;
  
  if (!channelName) {
    return res.redirect('/');
  }
  
  // Vérifier si la chaîne existe
  const channel = db.prepare(`
    SELECT channel_name, is_active, added_at 
    FROM channels 
    WHERE channel_name = ?
  `).get(channelName);
  
  if (!channel) {
    return res.status(404).send('Chaîne non trouvée');
  }
  
  const isActive = channel.is_active === 1;
  const isConnected = getActiveChannels().includes(channelName);
  
  res.send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Dashboard - ${channelName}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .container {
          background: white;
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          padding: 40px;
          max-width: 500px;
          width: 100%;
        }
        h1 {
          color: #333;
          margin-bottom: 10px;
          font-size: 28px;
        }
        .channel-name {
          color: #9146ff;
          font-weight: 600;
          margin-bottom: 30px;
        }
        .status {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 30px;
          padding: 15px;
          background: #f5f5f5;
          border-radius: 10px;
        }
        .status-indicator {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: ${isConnected ? '#10b981' : '#ef4444'};
          animation: ${isConnected ? 'pulse 2s infinite' : 'none'};
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .status-text {
          color: #666;
          font-weight: 500;
        }
        .button {
          width: 100%;
          padding: 15px;
          border: none;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          margin-bottom: 15px;
        }
        .button-primary {
          background: ${isActive ? '#ef4444' : '#10b981'};
          color: white;
        }
        .button-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        }
        .button-secondary {
          background: #f5f5f5;
          color: #666;
        }
        .button-secondary:hover {
          background: #e5e5e5;
        }
        .info {
          margin-top: 20px;
          padding: 15px;
          background: #f0f9ff;
          border-left: 4px solid #3b82f6;
          border-radius: 5px;
          color: #1e40af;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🤖 Dashboard Bot</h1>
        <div class="channel-name">@${channelName}</div>
        
        <div class="status">
          <div class="status-indicator"></div>
          <div class="status-text">
            ${isConnected ? 'Bot connecté' : 'Bot déconnecté'}
          </div>
        </div>
        
        <button 
          class="button button-primary" 
          id="toggleBtn"
          onclick="toggleBot()"
        >
          ${isActive ? '⏸️ Désactiver le bot' : '▶️ Activer le bot'}
        </button>
        
        <button 
          class="button button-secondary" 
          onclick="window.location.href='/'"
        >
          ← Retour à l'accueil
        </button>
        
        <div class="info">
          <strong>💡 Astuce:</strong> Le bot répond aux commandes !price, !token, !check et !chart dans votre chat Twitch.
        </div>
      </div>
      
      <script>
        async function toggleBot() {
          const btn = document.getElementById('toggleBtn');
          const channelName = '${channelName}';
          const isActive = ${isActive};
          
          btn.disabled = true;
          btn.textContent = '⏳ Chargement...';
          
          try {
            const response = await fetch(\`/api/channels/\${channelName}/toggle\`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' }
            });
            
            const data = await response.json();
            
            if (data.success) {
              location.reload();
            } else {
              alert('Erreur: ' + (data.error || 'Une erreur est survenue'));
              btn.disabled = false;
              btn.textContent = isActive ? '⏸️ Désactiver le bot' : '▶️ Activer le bot';
            }
          } catch (error) {
            alert('Erreur: ' + error.message);
            btn.disabled = false;
            btn.textContent = isActive ? '⏸️ Désactiver le bot' : '▶️ Activer le bot';
          }
        }
      </script>
    </body>
    </html>
  `);
});

export default router;

