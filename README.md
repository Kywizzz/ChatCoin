# 🤖 Twitch Memecoin Bot

Un bot Twitch autonome et plug & play pour afficher **prix et infos de memecoins** directement dans le chat du stream.

## ✨ Fonctionnalités

- **Plug & Play** : Les streamers ajoutent le bot via OAuth Twitch en un clic
- **Multi-chaînes** : Le bot peut gérer plusieurs chaînes simultanément
- **Commandes memecoin** :
  - `!price <token>` → Prix, MC, liquidity, variation 24h
  - `!token <name/address>` → Infos complètes du token
  - `!check <token>` → Mini rugcheck rapide
  - `!chart <token>` → Mini chart ASCII

## 🚀 Installation

### 1. Cloner le projet

```bash
git clone <repo_url>
cd mmcbot
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration

Copiez `env.example` vers `.env` et configurez :

```bash
cp env.example .env
```

Éditez `.env` :

```env
# Twitch OAuth (obligatoire)
TWITCH_CLIENT_ID=votre_client_id
TWITCH_CLIENT_SECRET=votre_client_secret
TWITCH_REDIRECT_URI=http://localhost:3000/auth/twitch/callback

# Server
PORT=3000
NODE_ENV=development

# Bot (optionnel, pour tests)
BOT_USERNAME=votre_bot_username
OAUTH_TOKEN=votre_bot_oauth_token

# Database (optionnel)
DB_PATH=./data/bot.db
```

### 4. Créer une application Twitch

1. Allez sur [Twitch Developers](https://dev.twitch.tv/console/apps)
2. Créez une nouvelle application
3. Récupérez le **Client ID** et **Client Secret**
4. Ajoutez l'URL de redirection : `http://localhost:3000/auth/twitch/callback` (dev) ou votre URL de production

### 5. Lancer le serveur

```bash
npm start
```

Le serveur démarre sur `http://localhost:3000`

## 📖 Utilisation

### Pour les streamers

1. Visitez `http://localhost:3000` (ou votre URL de production)
2. Cliquez sur "Ajouter le bot à ma chaîne"
3. Autorisez l'application Twitch
4. Le bot rejoint automatiquement votre chat !

### Commandes disponibles

Dans le chat Twitch :

- `!price bonk` → Affiche le prix de BONK
- `!token solana:EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` → Infos complètes
- `!check bonk` → Rugcheck rapide
- `!chart bonk` → Chart ASCII 24h

## 🏗️ Structure du projet

```
mmcbot/
├── src/
│   ├── server.js              # Serveur Express + OAuth
│   ├── bot.js                 # Bot Twitch multi-chaînes
│   ├── database.js            # Base de données SQLite
│   ├── commands/              # Commandes du bot
│   │   ├── price.js
│   │   ├── token.js
│   │   ├── check.js
│   │   ├── chart.js
│   │   └── index.js
│   ├── services/              # Services externes
│   │   └── dexscreener.js    # API DexScreener
│   └── utils/                 # Utilitaires
│       ├── format.js
│       └── chartAscii.js
├── data/                      # Base de données (généré)
├── package.json
├── env.example
└── README.md
```

## 🔧 API Endpoints

- `GET /` → Page d'accueil
- `GET /auth/twitch` → Démarre l'OAuth Twitch
- `GET /auth/twitch/callback` → Callback OAuth
- `GET /api/channels` → Liste des chaînes
- `DELETE /api/channels/:channelName` → Retirer une chaîne
- `GET /api/stats` → Statistiques des commandes

## 🚢 Déploiement

### Railway / Render

1. Push le projet sur GitHub
2. Connectez le repo à Railway/Render
3. Ajoutez les variables d'environnement :
   - `TWITCH_CLIENT_ID`
   - `TWITCH_CLIENT_SECRET`
   - `TWITCH_REDIRECT_URI` (votre URL de production + `/auth/twitch/callback`)
4. Déployez !

### VPS / Docker

```bash
# Avec PM2
npm install -g pm2
pm2 start src/server.js --name memecoin-bot
pm2 save
pm2 startup
```

## 📊 Base de données

Le bot utilise SQLite pour stocker :
- Les chaînes actives et leurs tokens OAuth
- Les statistiques des commandes

La base de données est créée automatiquement dans `data/bot.db`

## 🔐 Sécurité

- Les tokens OAuth sont stockés localement dans SQLite
- Utilisez HTTPS en production
- Ne commitez jamais votre `.env`

## 🛠️ Technologies

- **Node.js 20+**
- **Express** → Serveur web + API
- **tmi.js** → Client Twitch IRC
- **better-sqlite3** → Base de données
- **axios** → Requêtes HTTP
- **DexScreener API** → Données memecoins (gratuit)

## 📝 Licence

MIT

## 🤝 Support

Ouvrez une issue GitHub pour toute question ou bug.

