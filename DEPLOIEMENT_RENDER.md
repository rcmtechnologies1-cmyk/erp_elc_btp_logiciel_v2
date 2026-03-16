# Guide de déploiement ELC_BTP_V2 sur Render

## 📁 Structure du projet (nettoyée)

```
elc_btp_v2_extracted/
├── Dockerfile              # Build multi-stage Node → Nginx
├── nginx.conf              # Configuration Nginx pour SPA
├── render.yaml             # Configuration Render (Static Site)
├── .dockerignore           # Fichiers exclus de l'image Docker
├── .gitignore              # Fichiers exclus du git
├── index.html              # Point d'entrée HTML
├── package.json            # Dépendances npm
├── vite.config.ts          # Config Vite
└── src/                    # Code source React
    ├── main.tsx
    ├── app/App.tsx
    ├── features/           # Modules métier (chantiers, personnel, etc.)
    ├── components/         # UI components
    ├── styles/             # Tailwind CSS
    └── ...
```

## 🚀 Deux options de déploiement sur Render

### Option 1 (RECOMMANDÉE) : Static Site (GRATUIT, simple)

1. Pousser le code sur GitHub (sans `node_modules`, sans `.md`, sans fichiers temporaires)
2. Créer un nouveau service sur Render de type **Static Site**
3. Configurer :
   - **Build Command**: `npm ci && npm run build`
   - **Publish Directory**: `dist`
   - **Branch**: `main` (ou ta branche)
4. Déployer automatiquement à chaque push

⚠️ **Important** : Render Static Site nécessite que tous les fichiers nécessaires au build soient dans le repo. C'est bien le cas ici.

---

### Option 2 : Docker (Web Service)

1. Construire l'image Docker (ou laisser Render le faire)
2. Créer un **Web Service** sur Render
3. Configurer :
   - **Environment**: Docker
   - **Dockerfile**: à la racine
   - **Docker Context**: `.`
4. Render builder automatiquement l'image et déployer

---

## 🧹 Nettoyage effectué

✅ Supprimé :
- Tous les fichiers `.md` de documentation (30+)
- Dossier `guidelines/`
- Fichiers temporaires et de test
- Fichiers `.md` dans `src/features/*`

Conservé :
- Code source React (`src/`)
- Configuration (`package.json`, `vite.config.ts`, `postcss.config.mjs`)
- Fichiers de styles (`src/styles/`)
- Points d'entrée (`index.html`, `src/main.tsx`)

---

## 🔧 Commandes utiles

### Build local
```bash
npm install
npm run build
# Les fichiers sont dans le dossier `dist/`
```

### Test Docker local (option 2)
```bash
docker build -t elc-btp-v2 .
docker run -p 8080:80 elc-btp-v2
# Ouvrir http://localhost:8080
```

### Déployer sur Render

**Pour Static Site:**
1. Pousser vers GitHub
2. Sur Render Dashboard → New → Static Site
3. Connecter le repo GitHub
4. Configurer build/publish comme ci-dessus
5. Create Web Service

**Pour Docker:**
1. Pousser vers GitHub
2. Sur Render Dashboard → New → Web Service
3. Connecter le repo GitHub
4. Sélectionner "Docker" comme environment
5. Create Web Service

---

## ⚙️ Variables d'environnement

L'application utilise `localStorage` pour la persistence des données, donc **aucune variable d'environnement n'est requise** pour fonctionner en mode démo.

Si besoin de connecter un backend plus tard, ajouter dans Render :
```
VITE_API_URL=https://api.exemple.com
```

---

## 📝 Notes

- L'app est une SPA (Single Page Application) → Nginx est configuré pour faire tomber toutes les routes sur `index.html`
- Les assets sont mis en cache 1 an (hashés par Vite)
- Gzip activé
- Compatible avec Render Static Sites et Docker

---

**Projet prêt à être déployé !** 🎉
