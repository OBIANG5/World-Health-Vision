# World-Vision — lancement web, décision utilisateur 14 décembre 2026
Branche de travail isolée. Aucun déploiement, aucune dépense, aucune modification de production autorisés par ce checkpoint. React 19 / TypeScript / Vite conservés.
## Référence fonctionnelle validée
- Services: deux cartes principales exactes (Quel pays vous convient ?; Que valent vos revenus ailleurs ?), recherche, filtres, accès directs, familles complètes; Finance et marchés distincte; Trading et BRVM/BVMAC visibles; pas de priorité artificielle aux vols.
- Fiche A: carte véritable, nom complet monnaie + ISO, faits remarquables une ou deux phrases sourcées cliquables, climat/sécurité compacts, chiffres essentiels denses et détaillables, coût de vie compact, score, projets remontés (Tourisme, Voyager, Étudier, Travailler, Vivre, Entreprendre, Investir), liens détaillés et actualités.
- Coût de vie: Général, Détails, Mes revenus; même période et définition; pas de PIB utilisé comme consommation; pas de prix locaux inventés. Comparaison multi-source: sources, périodes, définitions, divergences, médiane/moyenne seulement pour observations réellement compatibles et indépendantes; aucune synthèse entre périodes incohérentes.
- Tourisme distinct du transport: incontournables, photos authentiques sous licence, catégories nature/culture/plages/activités/circuits, météo, budget, guides et acteurs locaux; affiliation transparente à terme. Catalogue mondial non encore alimenté.
- Globe: libre d'abord (MapLibre / Natural Earth / NASA à qualifier), sans nuages, limites visibles même Sahara, éclairage, rotation modérée, zoom et sélection directe pays/région/continent, modes météo/monnaies/actualités/données dont électricité, données réelles et partage avec fiche pays. Ne pas changer le moteur sans preuve.
- Logo exact fourni (œil globe vert bleu jaune): intégrer sans fond discordant, favicon, manifest et Apple Touch, accents non envahissants, Geist noir/blanc conservés.
- SEO: pages propres indexables avec SSR/prérendu qualifié, sitemap/hreflang si pertinent, noindex avant accord. Blog: brouillons sourcés, contrôle humain avant publication, aucune automatisation publique sans validation.
- Revenus: affiliation transparente et indépendante du classement; premium, Academy, sponsoring identifié, B2B/API sous licence.
- Sécurité: aucune donnée inventée, aucune identité fictive, aucun secret, aucun achat, pas de nouveau déploiement sans validation. Backend et identité à qualifier séparément.
## Ce lot
Catalogue Services, accès directs, nouvel écran coût de vie (Banque mondiale consommation et change), retrait de certains exemples préremplis, bases tourisme/études/travail/investissement/blog, styles compacts. Les pages à connecter ne prétendent pas offrir de réservation/cotations.
## Qualification
Code non exécuté dans un vrai checkout à ce stade. Ne pas annoncer READY ni production. Tester typecheck/build, parcours mobiles et desktop, Safari réel, sources, retour navigateur, overflow, navigation et comparaison; vérifier tout lien et licence; compléter les données et le logo. Ne pas confondre cette branche avec la référence finale approuvée après test.


## Checkpoint d’implémentation — 14 décembre 2026

Branche isolée `work/world-vision-launch-2026-12-14`. Ne pas déployer ni fusionner avant validation utilisateur.

- 90600f8859cbc5dda680b61e51598f4d6b9a751b : services, coût de la vie Général/Détails/Mes revenus, premières routes projets.
- fb0d18f2b09d2211ac2a0f0f91d6db749839ccf0 : fiche pays compacte, faits Gabon, noms complets monnaies, priorités destinations, globe.
- 585a8cc0430863469f7fd3b11ec048fee7e2e2ac : logo original détourage, favicon, contexte pays, couche monnaies.
- 002334676950bf8e7d9392149354dfca9aea48cf : tourisme illustré Gabon avec crédits/licences, onglet Tourisme, couches population/inflation/électricité Banque mondiale, optimisation du tracé et calculs de prix.

Vérification réelle : 7 assertions Node sur householdPriceMath.ts et launch-household-prices.test.mjs exécutées avec succès. SHA des blobs contrôlés identiques aux fichiers testés : 5ac90bd4f87659cf5e9523eb088efd5803f988dd et 0c6cd1b19a96ae87e648c2cab0f762f9b0407b95. Logo contrôlé : ca396a68953278b97f62f8226bffe8c3f4d03ab3.

Limites : compilation TypeScript/Vite complète, navigation réelle, rendu mobile, photos et appels réseau non qualifiés. Le clone local est bloqué par DNS ; Vercel a annulé les builds de cette branche selon sa configuration existante. Aucune publication, aucune dépense. Les couches météo et actualités ne disposent pas encore d’un flux mondial, les nouvelles couches devises et données restent à tester en direct. Tourisme et faits remarquables : pilote Gabon, pas une couverture mondiale. Photos à héberger et contrôler avant publication ; icône iPhone non intégrée. Pas de changement de moteur cartographique, ni de promesse HD. Données historiques et valeurs par défaut héritées à auditer. Score destinations : cinq critères, liste initiale limitée ; ne pas présenter comme classement mondial exhaustif. Blog : accès éditorial initial, pas de générateur automatique. SEO : métadonnées et noindex de prépublication, pas encore de SSR/prérendu ni d’URLs dédiées. Prochaine étape : qualification réelle de la branche et correction des défauts, puis présentation à l’utilisateur avant tout déploiement. Conserver intégralement les éléments validés ; ne pas réduire le périmètre à un seul service.


## Checkpoint responsive — après revue du 14 décembre
- cf6456d14b5699e815ed17a27eee5e0988482b58 : correction de huit sélecteurs liés à l'ancien identifiant RC4, barre et overlay restaurés, paysage mobile, retour du titre tourisme sans doublon.
- d34ad74bf3a65e69374a41a47d29ea05f0ac3e36 : grille de familles Services sur desktop, fiche pays carte/identité côte à côte, quatre colonnes d'indicateurs et sept projets sur grand écran, aucun capital/taux/durée de crédit prérempli.
- Exécution locale isolée des écrans principaux à partir des composants/JSX et CSS relevés dans GitHub, avec React 19.1.1 disponible localement, icônes de remplacement, données réseau absentes, catalogue de test et géométrie/textures de la maquette approuvée. Ce n'est PAS le checkout compilé, ni la version Vercel. 100/100 contrôles de disposition sur 10 tailles Chromium (320×720, 375×667, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900, 1920×1080, 844×390) ; recherche, filtre marchés, priorités, onglets coût, calcul budget, faits remarquables, onglets pays et filtre tourisme testés dans le harnais. Aucune affirmation de qualification intégrale. Photos distantes non accessibles, globe d'accueil non rendu par ce harnais, Safari/WebKit non exécuté. Les captures sont des preuves locales de structure visuelle uniquement.
- Recette complète scripts/consolidated-browser-qualification.mjs adaptée aux nouveaux accès directs et au nombre de colonnes desktop. À exécuter sur un checkout complet avec npm ci, npm run build, Playwright Chromium et WebKit; ne pas prétendre avoir exécuté cette recette. Inspection du code ne remplace pas le compilateur.
- Aucun déploiement volontaire ni achat. Les hooks automatiques Vercel de la branche work sont annulés selon la configuration existante. Ne pas fusionner ni publier avant validation.


### Dernière correction visuelle
Commit 75396bbe93c921af19191bbd6dc3b3d08594fac5: flèche de détail sur la même ligne que la période, grille projets quatre colonnes entre 375 et 999 px, libellé Découvrir le Gabon. Les 100 contrôles de disposition du harnais local ont été réexécutés après ces ajustements: 100/100; les assertions de navigation locale et budget ont également réussi. Ce harnais ne contient pas l'application complète et utilise React 19.1.1, des glyphes substitués et la carte de référence; pas de qualification Vite/React 19.2.4, globe d'accueil, réseau, Safari, ni backend. Les captures ne constituent pas une autorisation de publier. Prochaine action: obtenir un checkout complet dans Codex ou environnement de test autorisé, compiler et exécuter la recette complète; corriger et présenter le vrai rendu avant publication. Aucun achat ni changement de production.