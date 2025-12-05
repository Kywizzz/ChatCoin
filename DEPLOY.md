# 🚀 Guide de Déploiement

## Option 1 : Railway (Recommandé - Gratuit)

### Prérequis
- Compte GitHub
- Compte Railway (gratuit)

### Étapes

1. **Pousser le code sur GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/votre-username/mmcbot.git
   git push -u origin main
   ```

2. **Créer un projet sur Railway**
   - Allez sur [railway.app](https://railway.app)
   - Cliquez sur "New Project"
   - Sélectionnez "Deploy from GitHub repo"
   - Choisissez votre repository

3. **Configurer les variables d'environnement**
   Dans Railway, allez dans "Variables" et ajoutez :
   ```
   TWITCH_CLIENT_ID=votre_client_id
   TWITCH_CLIENT_SECRET=votre_client_secret
   TWITCH_REDIRECT_URI=https://votre-app.railway.app/auth/twitch/callback
   ADMIN_PASSWORD=votre_mot_de_passe_securise
   PORT=3000
   NODE_ENV=production
   DEXSCREENER_API_BASE=https://api.dexscreener.com/latest/dex
   DB_PATH=./data/bot.db
   ```

4. **Mettre à jour l'URL de redirection Twitch**
   - Allez sur [Twitch Developers](https://dev.twitch.tv/console/apps)
   - Modifiez votre application
   - Ajoutez l'URL de redirection : `https://votre-app.railway.app/auth/twitch/callback`

5. **Déployer**
   - Railway déploie automatiquement à chaque push
   - Le bot démarre automatiquement

### Limites du plan gratuit
- 500 heures/mois (≈ 20 jours de fonctionnement continu)
- Suffisant pour tester et MVP

---

## Option 2 : Render (Gratuit avec limitations)

### Problème avec Render
Render met en veille les services gratuits après 15 min d'inactivité. Pour un bot Twitch, il faut :
- Soit utiliser un service payant
- Soit ajouter un ping toutes les 5 min (solution de contournement)

### Solution de contournement (ping toutes les 5 min)
Ajoutez un endpoint de health check et utilisez un service comme [UptimeRobot](https://uptimerobot.com) (gratuit) pour ping toutes les 5 min.

---

## Option 3 : Fly.io (Vraiment gratuit)

### Étapes

1. **Installer Fly CLI**
   ```bash
   curl -L https://fly.io/install.sh | sh
   ```

2. **Créer un compte**
   ```bash
   fly auth signup
   ```

3. **Créer une app**
   ```bash
   fly launch
   ```

4. **Configurer les secrets**
   ```bash
   fly secrets set TWITCH_CLIENT_ID=votre_id
   fly secrets set TWITCH_CLIENT_SECRET=votre_secret
   fly secrets set TWITCH_REDIRECT_URI=https://votre-app.fly.dev/auth/twitch/callback
   fly secrets set ADMIN_PASSWORD=votre_mot_de_passe
   ```

5. **Déployer**
   ```bash
   fly deploy
   ```

---

## Recommandation

Pour un MVP, **Railway** est le meilleur choix :
- ✅ Gratuit (500h/mois)
- ✅ Simple à configurer
- ✅ Déploiement automatique
- ✅ HTTPS inclus
- ✅ Base de données incluse

---

## Après le déploiement

1. Testez l'OAuth Twitch
2. Vérifiez que le bot se connecte aux chaînes
3. Testez les commandes dans le chat
4. Accédez au dashboard admin

---

## Migration vers un plan payant (plus tard)

Quand vous aurez besoin de plus :
- **Railway** : $5/mois pour usage illimité
- **Render** : $7/mois pour service toujours actif
- **Fly.io** : Payez seulement ce que vous utilisez

