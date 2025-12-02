# FluentFlow - Analytics Dashboard

Tableau de bord d'analytics en **lecture seule** pour le projet FluentFlow, construit avec React + Vite + TypeScript + Supabase.

## 🚨 Contraintes Importantes

**Ce dashboard est STRICTEMENT en lecture seule :**
- Aucune opération d'écriture dans la base de données
- Aucune modification de schéma ou de structure
- Toutes les requêtes Supabase utilisent uniquement `.select()`
- Aucun `.insert()`, `.update()`, `.delete()`, `.upsert()`, ou `.rpc()`

## 📋 Prérequis

- Node.js 18+ et npm/yarn/pnpm
- Un projet Supabase avec les tables suivantes :
  - `user_profiles`
  - `chat_conversations`
  - `chat_messages`
  - `conversation_starters`
  - `suggested_exercises`
  - `reviews`

## 🚀 Installation

1. **Cloner et installer les dépendances :**
   ```bash
   npm install
   ```

2. **Configurer les variables d'environnement :**
   
   Créez un fichier `.env.local` à la racine du projet :
   ```env
   VITE_SUPABASE_URL=votre_url_supabase
   VITE_SUPABASE_KEY=votre_clé_anon_supabase
   ```
   
   ⚠️ **Important :** Utilisez la clé **anon/public** de Supabase, pas la clé service. Cette clé doit avoir des permissions de lecture sur les tables nécessaires.

3. **Lancer le serveur de développement :**
   ```bash
   npm run dev
   ```

4. **Ouvrir dans le navigateur :**
   ```
   http://localhost:5173
   ```

## 📊 Fonctionnalités du Dashboard

Le dashboard affiche 5 sections principales d'analytics :

### 1. Distribution des Langues Utilisateur
- Répartition des utilisateurs par `target_language` et `preferred_language`
- Source : `user_profiles`

### 2. Vue d'Ensemble de l'Engagement
- Nombre total de conversations
- Moyenne de messages par conversation
- Timeline des conversations groupées par jour
- Sources : `chat_conversations`, `chat_messages`

### 3. Contenu & Exercices
- Statistiques sur les exercices suggérés (total, actifs, ratio)
- Statistiques sur les conversation starters
- Sources : `suggested_exercises`, `conversation_starters`

### 4. Estimation d'Utilisation de Tokens
- Estimation des tokens utilisés par rôle (user vs assistant)
- Approximation : 1 token ≈ 4 caractères
- Source : `chat_messages`

### 5. Notes Moyennes par Langue
- Notes moyennes (1-5) groupées par langue cible
- Nombre d'avis par langue
- Sources : `reviews`, `user_profiles` (jointure côté client)

## 🏗️ Structure du Projet

```
/
├── src/
│   ├── lib/
│   │   ├── supabaseClient.ts      # Client Supabase (lecture seule)
│   │   └── analyticsRepository.ts # Fonctions d'analytics (lecture seule)
│   ├── pages/
│   │   └── AdminPanel.tsx         # Dashboard principal
│   ├── App.tsx                     # Composant racine
│   └── main.tsx                    # Point d'entrée
├── .env.local                      # Variables d'environnement (à créer)
├── package.json
└── vite.config.ts
```

## 🔒 Sécurité

- Le client Supabase est configuré pour être utilisé uniquement en lecture
- Toutes les fonctions du repository utilisent uniquement `.select()`
- Aucune opération d'écriture n'est possible depuis ce dashboard
- Les variables d'environnement ne doivent jamais être commitées (voir `.gitignore`)

## 🛠️ Scripts Disponibles

- `npm run dev` - Lance le serveur de développement
- `npm run build` - Compile le projet pour la production
- `npm run preview` - Prévisualise le build de production
- `npm run lint` - Vérifie le code avec ESLint
- `npm run deploy` - Déploie le projet sur GitHub Pages

## 📝 Notes Techniques

- **Agrégation côté client :** Certaines statistiques sont calculées côté client après récupération des données, pour éviter des requêtes SQL complexes.
- **Gestion d'erreurs :** Toutes les fonctions retournent des valeurs par défaut en cas d'erreur (tableaux vides, zéros, etc.).
- **TypeScript :** Le projet utilise TypeScript pour la sécurité des types.

## ⚠️ Troubleshooting

**Erreur "Missing Supabase environment variables" :**
- Vérifiez que `.env.local` existe et contient `VITE_SUPABASE_URL` et `VITE_SUPABASE_KEY`

**Erreurs de connexion Supabase :**
- Vérifiez que votre URL et clé Supabase sont correctes
- Vérifiez que les tables existent dans votre base de données
- Vérifiez les permissions RLS (Row Level Security) de votre clé anon

**Données vides :**
- Vérifiez que vos tables contiennent des données
- Vérifiez la console du navigateur pour les erreurs détaillées

## 🚀 Deployment to GitHub Pages

### Prerequisites

- Node.js 18+ and npm installed
- The GitHub repository `mehdidouyeb/mobileapp` is configured and linked to your local project

### Local Development

1. Create a `.env.local` file at the root of the project with:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_KEY=your_supabase_key
   ```

2. **Important notes about environment variables:**
   - For local development, you may use the Supabase `service_role` key in `.env.local` for testing purposes only.
   - The `service_role` key must **never** be exposed, committed to Git, or used in public deployments.
   - The `.env.local` file is already in `.gitignore` and will not be committed.

3. Start the development server:
   ```bash
   npm run dev
   ```

### Deployment to GitHub Pages

1. **Prepare environment variables for deployment:**
   - For GitHub Pages deployment, you must use the **anon** (public) Supabase key.
   - The anon key is protected by Row Level Security (RLS) and is safe to expose in public deployments.
   - You can set these variables in GitHub Actions secrets or use a build-time configuration.

2. **Build and deploy:**
   ```bash
   npm install
   npm run build
   npm run deploy
   ```

3. **Configure GitHub Pages:**
   - Go to your GitHub repository: `https://github.com/mehdidouyeb/mobileapp`
   - Navigate to **Settings → Pages**
   - Under "Source", select the `gh-pages` branch
   - Click **Save**

4. **Access your deployed app:**
   - The app will be available at: `https://mehdidouyeb.github.io/mobileapp/`
   - It may take a few minutes for the changes to propagate after deployment.

### Environment Variables in Production

For GitHub Pages, you have two options:

**Option 1: Build-time environment variables (recommended)**
- Set environment variables in your CI/CD pipeline or GitHub Actions
- These will be embedded in the build at compile time

**Option 2: Runtime configuration**
- You can modify the build process to inject environment variables, but this requires additional configuration

**Important:** Never commit `.env.local` or any file containing the `service_role` key to the repository.

## 📄 Licence

Ce projet est un dashboard interne pour FluentFlow.

