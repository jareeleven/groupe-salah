# Groupe SALAH — Refonte site web

Refonte premium statique du site [groupesalah.com](https://groupesalah.com/) (Groupe industriel algérien, Oran).

## Structure
- `docs/` : site statique prêt pour GitHub Pages (source de déploiement recommandée).
- `site-refonte/` : source de travail du site.
- `contenu-site-groupesalah.md` : contenu extrait/réécrit depuis l'ancien site.

## Fonctionnalités
- Multi-pages : Accueil, Le Groupe, Filiales, C.D.E., SALAH Gaz, SALAH Plast, Activité, Carrières, Contact, Mentions légales, 404.
- Design premium navy/gold, responsive, animations légères.
- Catalogue produits + fiche + comparateur + panier devis (localStorage).
- Formulaire contact/devis avec récapitulatif du panier, 69 wilayas, indicatif pays (DZA +213).
- Routage email configurable par type de demande (admin local).
- Widget WhatsApp (numéros configurables, à confirmer par le propriétaire).
- PWA (manifest + service worker) et bouton d'installation.
- Admin local (`admin.html`) : routage, catégories, produits, médias activité.

## Déploiement GitHub Pages
1. Pousser le repo sur GitHub.
2. Dans **Settings > Pages**, choisir **Deploy from a branch**.
3. Branch: `main` / Folder: `/docs`.

## Configuration
- Emails de routage / numéros WhatsApp / produits / médias : via `docs/admin.html` (stockage local navigateur).
- Pour la production, connecter un backend (Formspree/CRM/API) pour l'envoi réel des formulaires.
