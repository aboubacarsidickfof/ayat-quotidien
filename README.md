# Ayât — les signes du jour

Site de méditation quotidienne : un verset du Coran + une réflexion sur un signe de la création, publié automatiquement chaque jour.

## Comment ça marche

- `index.html` : la page du site (affiche la méditation du jour + les archives)
- `data/publications.json` : la base de toutes les méditations publiées
- `generate.js` : script qui demande à l'API Claude de générer la méditation du jour
- `.github/workflows/daily-publish.yml` : la tâche planifiée qui exécute `generate.js` chaque jour et republie le site automatiquement

7 méditations sont déjà incluses pour que le site fonctionne immédiatement, même avant la première exécution automatique.

## Mise en ligne (gratuite, ~10 minutes)

### 1. Créer le dépôt GitHub
1. Va sur [github.com/new](https://github.com/new), crée un dépôt (ex. `ayat-quotidien`), public ou privé.
2. Sur ton ordinateur, dans le dossier de ce projet :
   ```
   git init
   git add .
   git commit -m "Premier déploiement"
   git branch -M main
   git remote add origin https://github.com/TON-PSEUDO/ayat-quotidien.git
   git push -u origin main
   ```

### 2. Ajouter ta clé API Anthropic comme secret
1. Crée une clé sur [console.anthropic.com](https://console.anthropic.com/) (section API Keys).
2. Sur GitHub, va dans **Settings → Secrets and variables → Actions → New repository secret**.
3. Nom : `ANTHROPIC_API_KEY`, valeur : ta clé.

### 3. Activer la publication automatique
Le workflow est déjà configuré pour s'exécuter chaque jour à 4h30 UTC. Tu peux aussi le lancer manuellement : onglet **Actions** → "Publication quotidienne" → **Run workflow**, pour vérifier que tout fonctionne avant d'attendre le lendemain.

### 4. Activer GitHub Pages (pour avoir une URL publique)
1. Va dans **Settings → Pages**.
2. Source : **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Ton site sera accessible à `https://TON-PSEUDO.github.io/ayat-quotidien/` après 1-2 minutes.

## Personnaliser

- **Heure de publication** : réglée sur 5h30 UTC (≈ 6h30-7h30 heure de Paris selon l'heure d'été/hiver, proche de l'aube). Modifie la ligne `cron: "30 5 * * *"` dans `.github/workflows/daily-publish.yml` si tu veux une autre heure (format cron, toujours en UTC — GitHub Actions ne suit pas automatiquement le changement d'heure).
- **Ton/style des réflexions** : modifie le `systemPrompt` dans `generate.js`.
- **Couleurs et police** : variables CSS en haut de `index.html` (`:root { --bg-deep, --accent-gold, ... }`).
- **Modifier une méditation passée ou en ajouter une à la main** : édite directement `data/publications.json`.

## Important — vérification du contenu religieux

Le contenu est généré par IA. Avant publication, ou au moins régulièrement, il est recommandé de :
- Vérifier chaque référence coranique (sourate/verset) auprès d'un Coran imprimé ou d'un site de référence (ex. quran.com).
- Faire relire les réflexions par une personne compétente en sciences islamiques si le site est destiné à un large public.

Le script est volontairement conçu pour rester sobre (pas de ton polémique, pas de comparaisons dépréciatives), mais une IA peut se tromper sur une référence ou une formulation — la vérification humaine reste nécessaire pour un contenu à caractère religieux.
