import express from 'express';
import db from '../database.js';
import { getActiveChannels, addChannel, removeChannel } from '../bot.js';
import { requireAdmin, checkAdminPassword, createAdminSession, deleteAdminSession, cleanExpiredSessions } from '../middleware/auth.js';

const router = express.Router();

// Nettoyer les sessions expirées au démarrage (avec gestion d'erreur)
try {
  cleanExpiredSessions();
} catch (error) {
  console.error('Erreur nettoyage sessions:', error);
}

/**
 * Page de login admin
 */
router.get('/admin/login', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Admin Login</title>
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
          max-width: 400px;
          width: 100%;
        }
        h1 {
          color: #333;
          margin-bottom: 30px;
          text-align: center;
        }
        input {
          width: 100%;
          padding: 15px;
          border: 2px solid #e5e5e5;
          border-radius: 10px;
          font-size: 16px;
          margin-bottom: 20px;
          transition: border-color 0.3s;
        }
        input:focus {
          outline: none;
          border-color: #9146ff;
        }
        button {
          width: 100%;
          padding: 15px;
          background: #9146ff;
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        button:hover {
          background: #7c3aed;
          transform: translateY(-2px);
        }
        .error {
          color: #ef4444;
          margin-top: 10px;
          text-align: center;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🔐 Admin Login</h1>
        <form id="loginForm" onsubmit="handleLogin(event)">
          <input 
            type="password" 
            id="password" 
            placeholder="Mot de passe admin" 
            required
            autofocus
          />
          <button type="submit">Se connecter</button>
          <div id="error" class="error"></div>
        </form>
      </div>
      
      <script>
        async function handleLogin(e) {
          e.preventDefault();
          const password = document.getElementById('password').value;
          const errorDiv = document.getElementById('error');
          
          try {
            const response = await fetch('/api/admin/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ password })
            });
            
            const data = await response.json();
            
            if (data.success) {
              window.location.href = '/admin';
            } else {
              errorDiv.textContent = data.error || 'Mot de passe incorrect';
            }
          } catch (error) {
            errorDiv.textContent = 'Erreur de connexion';
          }
        }
      </script>
    </body>
    </html>
  `);
});

/**
 * Dashboard admin (protégé)
 */
router.get('/admin', requireAdmin, async (req, res) => {
  try {
    // Stats globales
    const totalChannelsResult = db.prepare('SELECT COUNT(*) as count FROM channels').get();
    const totalChannels = totalChannelsResult?.count || 0;
    
    const activeChannelsResult = db.prepare('SELECT COUNT(*) as count FROM channels WHERE is_active = 1').get();
    const activeChannels = activeChannelsResult?.count || 0;
    
    const totalCommandsResult = db.prepare('SELECT COUNT(*) as count FROM command_stats').get();
    const totalCommands = totalCommandsResult?.count || 0;
    
    // Commandes par type
    const commandStats = db.prepare(`
      SELECT 
        command,
        COUNT(*) as count,
        COUNT(DISTINCT channel_name) as channels
      FROM command_stats
      GROUP BY command
      ORDER BY count DESC
    `).all() || [];
    
    // Chaînes actives
    const channels = db.prepare(`
      SELECT 
        channel_name,
        is_active,
        added_at,
        (SELECT COUNT(*) FROM command_stats WHERE channel_name = channels.channel_name) as command_count
      FROM channels
      ORDER BY added_at DESC
    `).all() || [];
    
    const connectedChannels = getActiveChannels() || [];
    
    res.send(`
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin Dashboard</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #f5f5f5;
            padding: 20px;
          }
          .header {
            background: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          h1 { color: #333; }
          .logout-btn {
            padding: 10px 20px;
            background: #ef4444;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
          }
          .stat-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          .stat-value {
            font-size: 32px;
            font-weight: bold;
            color: #9146ff;
            margin-bottom: 5px;
          }
          .stat-label {
            color: #666;
            font-size: 14px;
          }
          .section {
            background: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 20px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          .section h2 {
            margin-bottom: 15px;
            color: #333;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #e5e5e5;
          }
          th {
            background: #f9fafb;
            font-weight: 600;
            color: #666;
          }
          .status-badge {
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 600;
          }
          .status-active {
            background: #d1fae5;
            color: #065f46;
          }
          .status-inactive {
            background: #fee2e2;
            color: #991b1b;
          }
          .status-connected {
            background: #dbeafe;
            color: #1e40af;
          }
          .btn {
            padding: 6px 12px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 12px;
            margin-right: 5px;
          }
          .btn-danger {
            background: #ef4444;
            color: white;
          }
          .btn-primary {
            background: #10b981;
            color: white;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🔐 Dashboard Admin</h1>
          <a href="/api/admin/logout" class="logout-btn">Déconnexion</a>
        </div>
        
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-value">${totalChannels}</div>
            <div class="stat-label">Chaînes totales</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${activeChannels}</div>
            <div class="stat-label">Chaînes actives</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${connectedChannels.length}</div>
            <div class="stat-label">Bot connecté</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${totalCommands}</div>
            <div class="stat-label">Commandes exécutées</div>
          </div>
        </div>
        
        <div class="section">
          <h2>📊 Statistiques des commandes</h2>
          <table>
            <thead>
              <tr>
                <th>Commande</th>
                <th>Utilisations</th>
                <th>Chaînes</th>
              </tr>
            </thead>
            <tbody>
              ${commandStats.map(stat => `
                <tr>
                  <td><code>!${stat.command}</code></td>
                  <td>${stat.count}</td>
                  <td>${stat.channels}</td>
                </tr>
              `).join('') || '<tr><td colspan="3">Aucune donnée</td></tr>'}
            </tbody>
          </table>
        </div>
        
        <div class="section">
          <h2>📺 Gestion des chaînes</h2>
          <table>
            <thead>
              <tr>
                <th>Chaîne</th>
                <th>Statut</th>
                <th>Connecté</th>
                <th>Commandes</th>
                <th>Ajouté le</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${channels.map(channel => {
                const isConnected = connectedChannels.includes(channel.channel_name);
                const isActive = channel.is_active === 1;
                return `
                  <tr>
                    <td><strong>${channel.channel_name}</strong></td>
                    <td>
                      <span class="status-badge ${isActive ? 'status-active' : 'status-inactive'}">
                        ${isActive ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td>
                      <span class="status-badge ${isConnected ? 'status-connected' : ''}">
                        ${isConnected ? '✅ Connecté' : '❌ Déconnecté'}
                      </span>
                    </td>
                    <td>${channel.command_count || 0}</td>
                    <td>${new Date(channel.added_at).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <button 
                        class="btn ${isActive ? 'btn-danger' : 'btn-primary'}"
                        onclick="toggleChannel('${channel.channel_name}', ${isActive})"
                      >
                        ${isActive ? 'Désactiver' : 'Activer'}
                      </button>
                      <button 
                        class="btn btn-danger"
                        onclick="removeChannel('${channel.channel_name}')"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        
        <script>
          async function toggleChannel(channelName, isActive) {
            const action = isActive ? 'désactiver' : 'activer';
            if (!confirm('Êtes-vous sûr de vouloir ' + action + ' cette chaîne ?')) return;
            
            try {
              const response = await fetch('/api/admin/channels/' + channelName + '/toggle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
              });
              
              const data = await response.json();
              if (data.success) {
                location.reload();
              } else {
                alert('Erreur: ' + (data.error || 'Une erreur est survenue'));
              }
            } catch (error) {
              alert('Erreur: ' + error.message);
            }
          }
          
          async function removeChannel(channelName) {
            if (!confirm('Êtes-vous sûr de vouloir supprimer la chaîne ' + channelName + ' ?')) return;
            
            try {
              const response = await fetch('/api/admin/channels/' + channelName, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' }
              });
              
              const data = await response.json();
              if (data.success) {
                location.reload();
              } else {
                alert('Erreur: ' + (data.error || 'Une erreur est survenue'));
              }
            } catch (error) {
              alert('Erreur: ' + error.message);
            }
          }
        </script>
      </body>
      </html>
    `);
  } catch (error) {
    console.error('Erreur dashboard admin:', error);
    console.error('Stack:', error.stack);
    res.status(500).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Erreur</title>
        <meta charset="utf-8">
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 600px;
            margin: 50px auto;
            padding: 20px;
            background: #fee2e2;
            color: #991b1b;
          }
          h1 { color: #dc2626; }
          pre { background: white; padding: 15px; border-radius: 5px; overflow-x: auto; }
        </style>
      </head>
      <body>
        <h1>❌ Erreur serveur</h1>
        <p>Une erreur est survenue lors du chargement du dashboard admin.</p>
        <pre>${error.message}\n${error.stack}</pre>
        <a href="/admin/login">Retour au login</a>
      </body>
      </html>
    `);
  }
});

/**
 * API: Login admin
 */
router.post('/api/admin/login', express.json(), (req, res) => {
  const { password } = req.body;
  
  if (!checkAdminPassword(password)) {
    return res.status(401).json({ error: 'Mot de passe incorrect' });
  }
  
  const token = createAdminSession();
  res.cookie('admin_token', token, { 
    httpOnly: true, 
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: 'strict'
  });
  
  res.json({ success: true });
});

/**
 * API: Logout admin
 */
router.get('/api/admin/logout', (req, res) => {
  const token = req.cookies?.admin_token;
  if (token) {
    deleteAdminSession(token);
  }
  res.clearCookie('admin_token');
  res.redirect('/admin/login');
});

/**
 * API: Toggle channel (admin)
 */
router.post('/api/admin/channels/:channelName/toggle', requireAdmin, async (req, res) => {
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
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * API: Supprimer une chaîne (admin)
 */
router.delete('/api/admin/channels/:channelName', requireAdmin, async (req, res) => {
  try {
    const { channelName } = req.params;
    await removeChannel(channelName);
    db.prepare('DELETE FROM channels WHERE channel_name = ?').run(channelName);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

