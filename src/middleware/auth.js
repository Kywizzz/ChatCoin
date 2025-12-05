import db from '../database.js';
import crypto from 'crypto';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

/**
 * Génère un token de session admin
 */
export function generateAdminToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Crée une session admin
 */
export function createAdminSession() {
  const token = generateAdminToken();
  const expiresAt = Date.now() + (24 * 60 * 60 * 1000); // 24 heures
  
  db.prepare(`
    INSERT INTO admin_sessions (session_token, expires_at)
    VALUES (?, ?)
  `).run(token, expiresAt);
  
  return token;
}

/**
 * Vérifie si un token admin est valide
 */
export function validateAdminSession(token) {
  if (!token) return false;
  
  const session = db.prepare(`
    SELECT * FROM admin_sessions 
    WHERE session_token = ? AND expires_at > ?
  `).get(token, Date.now());
  
  return !!session;
}

/**
 * Supprime une session admin
 */
export function deleteAdminSession(token) {
  db.prepare(`
    DELETE FROM admin_sessions WHERE session_token = ?
  `).run(token);
}

/**
 * Nettoie les sessions expirées
 */
export function cleanExpiredSessions() {
  db.prepare(`
    DELETE FROM admin_sessions WHERE expires_at <= ?
  `).run(Date.now());
}

/**
 * Middleware pour protéger les routes admin
 */
export function requireAdmin(req, res, next) {
  const token = req.cookies?.admin_token || req.headers['x-admin-token'];
  
  if (!token || !validateAdminSession(token)) {
    // Si c'est une requête API, retourner JSON
    if (req.path.startsWith('/api/')) {
      return res.status(401).json({ error: 'Accès non autorisé' });
    }
    // Sinon, rediriger vers la page de login
    return res.redirect('/admin/login');
  }
  
  next();
}

/**
 * Vérifie le mot de passe admin
 */
export function checkAdminPassword(password) {
  return password === ADMIN_PASSWORD;
}

