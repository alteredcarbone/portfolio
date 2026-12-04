# Portfolio de Maxime Dupont

Interface React et Vite. Le Worker Cloudflare du dossier `Backend` fournit le catalogue, le formulaire de contact et l’administration.

## Développement

```sh
npm install
npm run dev
```

Démarrer aussi le Worker local en suivant les instructions de `Backend/README.md`. Par défaut, le frontend utilise `http://localhost:8787` en développement. `VITE_API_URL` permet d’indiquer une autre adresse dans un fichier `.env.local`.

## Build de production

- Définir `VITE_API_URL` à l’adresse HTTPS du Worker si celui-ci est hébergé sur un domaine distinct. Si la variable est vide, le frontend appelle `/api` sur son propre domaine.
- L’origine du frontend doit figurer dans `CORS_ORIGIN` dans le cas de deux domaines. Le Worker autorise `https://m-dupont.com` dans sa configuration versionnée.
- `VITE_CONTACT_EMAIL` permet de personnaliser l’adresse affichée sur la page Contact. Par défaut, elle reprend celle du CV public.
- `npm run build` génère le site dans `dist`.