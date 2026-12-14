# World-Vision — checkpoint de lancement, 14 décembre 2026

## Reprise exacte et décision
Objectif utilisateur : publier la dernière version validée sur un vrai domaine, pas recommencer une maquette. Préserver la proposition A, Services validés, le globe, les fiches et les connexions existantes. Stack effective du frontend React 19 / TypeScript / Vite.
Source de travail initiale : 711871cae719eecb3aa92fb614f85562cda05880. Correction TypeScript isolée (import inutilisé) : fc93bb1da56e0e8f35c1999299480f6e44951a79. Prévisualisation Vercel dpl_CHapA766TxSf9qxMFFkne8rNCSXQ, état READY, URL https://world-health-vision-v2-3fvuxd4zj.vercel.app. Compilation tsc + Vite réussie lors du tour précédent. Pas de promotion. Cette branche d'audit part du commit corrigé, ne modifie pas la prévisualisation.

## Contrôles HTTP effectués sur cette prévisualisation
Requêtes GET authentifiées via le connecteur Vercel, 14 décembre 2026. Aucune valeur secrète consignée.
| Route | Résultat |
|---|---|
| / | 200 HTML, titre World-Vision, root SPA, robots noindex |
| /assets/index-C9bjPHXz.js | 200 JavaScript |
| /brand/world-vision-eye.png | 200 image/png |
| /?wv=country&iso3=GAB | 200 HTML (shell seulement, pas un test de rendu) |
| /fx-api/latest?base=EUR&symbols=USD | 200 JSON, base EUR, USD numérique, date 2026-12-14 |
| /api/catalog/countries?includeAggregates=false&activeOnly=true&limit=2 | 404 |
| /api/catalog/countries/GAB | 404 |
| /api/timeseries/countries/GAB/published-coverage | 404 |
| /robots.txt | 404 |

Diagnostic de configuration : aucun VITE_WHV_API_BASE_URL ni autre variable listée sur le projet Vercel (métadonnées uniquement); src/api/whvApi.ts utilise une base vide par défaut. Le proxy /api vers localhost:8080 de vite.config.ts est exclusivement un proxy de développement, absent de vercel.json. Le proxy /fx-api existe sur Vercel et répond. Aucune autre application Vercel ne paraît être le backend World-Vision dans le compte connecté. Trois comptes Railway interrogés en lecture seule : aucun projet retourné. Cela ne prouve pas l'absence de tout hébergement externe. Aucun service créé, aucun secret consulté. Le conteneur de travail ne résout ni github.com ni le domaine Vercel : pas de checkout ni de tests navigateur possibles ici. Les tests de parcours Chromium/WebKit existants n'ont pas été exécutés dans cette session. Un 200 sur la SPA ne signifie pas que les pages ou données fonctionnent. Aucun test Safari iPhone réel.

## Infrastructure existante
infra/docker-compose.yml existe : gateway Spring, catalog, timeseries, analytics Python, ingestion Python, TimescaleDB, Keycloak + DB, Redis, observabilité. Le README et docs/architecture/local-run-without-docker.md décrivent les ports, endpoints et dépendances. Les réglages de développement (dont sécurité désactivée) ne sont pas un modèle de production. Préserver les données existantes et ne pas recréer une base ou exposer directement Postgres, Keycloak admin, ingestion, Grafana ou services internes.
Priorité : retrouver l'hébergement de la passerelle ou qualifier un hébergement de staging autorisé; vérifier health, catalog et timeseries, authentification/autorisation, sauvegardes/restauration, secrets et TLS; connecter le frontend par un /api de même origine ou une base API publique explicitement approuvée avec CORS approprié. Ne jamais utiliser un fallback inventé. Pour un VPS, dimensionner sur la charge mesurée et choisir le périmètre minimal; ingestion et observabilité doivent être planifiées, pas supprimées arbitrairement. Aucun achat ni ouverture de ports effectués.

## Domaine (lecture seule, prix Vercel au 14 décembre 2026, USD/an hors taxes)
| Nom | Disponible selon Vercel | Achat | Renouvellement |
|---|---|---:|---:|
| worldvision.app | oui | 9.99 | 15 |
| worldvision.world | non | — | — |
| worldvision.media | oui | 7.99 | 41 |
| worldvisionatlas.com | oui | 11.90 | 11.90 |
| worldvision360.com | oui | 11.90 | 11.90 |
| mondialens.com | oui | 11.90 | 11.90 |
| globelens.app | oui | 9.99 | 15 |
Disponibilité et prix non garantis à l'achat. Aucun domaine enregistré. Ne pas acheter avant choix utilisateur et vérification marque (World Vision International et marques existantes; vérifier INPI/EUIPO/WIPO classes pertinentes, risque de confusion, pas une conclusion juridique). Vercel Hobby réservé à l'usage personnel non commercial; Pro annonce 20 USD/mois hors consommation supplémentaire. Vérifier le plan effectif et comparer VPS avec frontend statique ou autre hébergeur commercial autorisé avant engagement, en tenant compte des quatre projets. Sources publiques : https://vercel.com/domains/pricing ; https://vercel.com/docs/plans/hobby ; https://vercel.com/docs/plans/pro-plan ; https://www.wvi.org/terms-use .

## Prochaine séquence — critères de sortie
1. Récupérer gateway existante ou qualifier staging sécurisé avec budget autorisé, sans réécriture. GET sur /api/catalog/countries, /api/catalog/countries/GAB, /api/timeseries/countries/GAB/published-coverage et comparer les données à leurs sources. Les trois 404 sont un blocage de publication.
2. Exécuter depuis checkout complet npm ci, npm run build puis scripts/consolidated-browser-qualification.mjs avec Chromium et WebKit. Vérifier à la main captures, flux et responsive, puis iPhone Safari réel. Contrôler données Banque mondiale, change, actualités non vérifiées GDELT, météo, tourisme pilote, liens et licences; distinguer indisponible de zéro. Ne pas promettre la couverture mondiale.
3. Vérifier les comptes/profils, confidentialité, droits, politique et mentions, limites des services. Le projet reste noindex avant accord.
4. Choisir domaine et hébergement commercial, obtenir validation utilisateur et autorisation de dépense explicite. Avant publication, adapter règles noindex (HTML, script de build et X-Robots-Tag), pages indexables, robots, sitemap, canonical, URLs de pays; tester production staging avant rattachement DNS/TLS et promotion. Ne pas promouvoir la prévisualisation actuelle telle quelle.
5. Contrôler HTTPS, redirections, robots, erreurs réseau, API, logs et rollback sur domaine définitif.
Pas de modification de code produit dans ce checkpoint. Pas de compilation ni déploiement volontaire supplémentaire dans cette session; aucune dépense volontaire; coût/quota des anciens builds inconnu. La sauvegarde GitHub peut déclencher les hooks existants (branche work hors liste des builds autorisés). Ne pas prétendre avoir livré le site final.

## Prompt de reprise
Reprendre exactement cette branche et ce diagnostic. Ne pas refaire les maquettes, ne pas renvoyer un ancien lien. Résoudre l'accès aux vraies API puis qualifier le frontend complet avant achat/production. Respecter les décisions détaillées dans LAUNCH_WEB_REPRISE_2026-12-14.md. Documenter les preuves et blocages à chaque étape. Garder la prévisualisation existante intacte tant que la nouvelle n'est pas qualifiée.
