// GitHub Pages répond 404 à « /blog/ » alors que « /blog » existe (export statique sans barre finale).
// Ce script, posé dans la page 404, renvoie vers la même adresse sans la barre finale. Une vraie page
// absente (« /inconnue ») n'a pas de barre finale : elle reste sur la 404, sans boucle.
export const SCRIPT_BARRE_FINALE =
  '(function(){var p=location.pathname;var q=p.replace(/\\/+$/,"");' +
  'if(q&&q!==p){location.replace(q+location.search+location.hash);}})();';
