
# 🚀 Twitch Memecoin Bot — Full Code

Un bot Twitch autonome pour afficher **prix et infos de memecoins** directement dans le chat du stream.  
Ce projet est conçu pour être **plug & play** : un utilisateur clique sur un lien OAuth Twitch → ajoute le bot à sa chaîne → le bot rejoint automatiquement et répond aux commandes.

---

## 🎯 Objectif
Fournir un outil simple pour streamer crypto/memecoins :

- `!price <token>` → Prix, MC, liquidity, variation 24h  
- `!token <name/address>` → Infos générales du token  
- `!check <token>` → Mini rugcheck rapide  
- `!chart <token>` → Mini chart ASCII  

MVP autonome et **full code**, sans no-code ni Wized/Xano.

---

## 🧩 Stack Technique

- **Langage** : Node.js 20+  
- **Librairies** :
  - `tmi.js` → Twitch chat bot  
  - `axios` → Appels API  
  - `dotenv` → Variables d’environnement  
- **API principale** : DexScreener (gratuit, multi-chain, memecoins)
- **Hébergement** : Railway / Render / VPS Docker pour 24/7

---

## ⚙️ Fonctionnement

```
[Utilisateur] 
      ↓
[OAuth Twitch] → Bot obtient le token de la chaîne
      ↓
[Bot Node.js] rejoint automatiquement le chat
      ↓
[Bot] écoute le chat → commandes !price, !token, !check, !chart
      ↓
[Bot] interroge DexScreener → formate les données → renvoie dans le chat
```

- L’utilisateur final **ne touche à rien**.  
- Tout est automatique et instantané.

---

## 🧱 Structure du projet

```
/twitch-memecoin-bot
│
├── src/
│   ├── bot.js               # Script principal du bot
│   ├── commands/
│   │   ├── price.js
│   │   ├── token.js
│   │   ├── check.js
│   │   └── chart.js
│   ├── services/
│   │   └── dexscreener.js   # Wrapper API DexScreener
│   └── utils/
│       ├── format.js
│       └── chartAscii.js
│
├── channels.json            # Liste des chaînes actives
├── .env                     # Variables d'environnement
└── package.json
```

---

## 🏗️ Installation

1. Cloner le projet :
```
git clone <repo_url>
cd twitch-memecoin-bot
```

2. Installer les dépendances :
```
npm install
```

3. Créer le fichier `.env` :
```
TWITCH_BOT_USERNAME=<votre_nom_bot>
TWITCH_OAUTH_TOKEN=<oauth_token>
DEXSCREENER_API_BASE=https://api.dexscreener.com/latest/dex
```

4. Lancer le bot en local :
```
node src/bot.js
```

---

## 🧪 Commandes disponibles

- `!price <token>`  
  Affiche : prix actuel, MC, liquidity, variation 24h

- `!token <name_or_address>`  
  Affiche : infos complètes du token et de ses pairs

- `!check <token>`  
  Mini rugcheck : liquidity lock, FDV, top holders, contract renounced

- `!chart <token>`  
  Affiche un mini chart ASCII du token (6–12 points)

---

## 🔧 Déploiement Production

- **Option 1 : Railway / Render**  
  - Push le projet sur GitHub  
  - Connecter le repo à Railway / Render  
  - Ajouter les variables d’environnement  
  - Lancer le service → le bot est actif 24/7  

- **Option 2 : VPS / Docker**  
  - Créer un container Docker Node.js  
  - Lancer le bot avec `pm2 start src/bot.js`  
  - Toujours actif et auto-restart en cas de crash

---

## 📈 Fonctionnalités Plug & Play

1. OAuth Twitch intégré → bot ajouté automatiquement  
2. L’utilisateur **ne configure rien** côté code  
3. Commandes memecoins opérationnelles dès que le bot rejoint le chat  
4. Possibilité d’ajouter de nouvelles commandes facilement via `src/commands/`

---

## 🗂️ Extensions futures

- Dashboard web pour analytics (optionnel)  
- Overlay OBS pour prix live / variation  
- Alertes automatiques pump/dump  
- IA pour mini commentaires fun et scoring avancé des memecoins  

---

## 📝 Licence

MIT

---

## 🤝 Support

Ouvrir une issue GitHub pour toute question ou bug.
