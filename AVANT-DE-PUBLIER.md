# Avant de publier

Toute branche partie avant le 19/12/2026 (ex. `page-ville-pub`) doit être rebasée sur origin/main avant publication, sinon elle efface `public/livret/` et l'espace Séjourner. `npm run build && npm test` doit passer.

## Vérification locale des mots de passe wifi

Le dépôt est public : les mots de passe wifi ne sont jamais écrits dans un fichier du dépôt. Pour vérifier qu'aucune page hors `livret/` ne les contient, lancer les tests avec le chemin du dossier des sources de livrets (hors dépôt) :

```bash
LIVRETS_SOURCES="<chemin>/NOMADAIR/01_Biens" npm test
```

Sans cette variable (CI), ce test seul est ignoré ; les autres garde-fous (noindex, aucun .mp4, coffre chiffré sans mot de passe en clair) tournent partout.
