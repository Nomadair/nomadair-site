#!/usr/bin/env python3
"""Produit lib/logements.json et public/sejourner/<slug>/01..06.jpg pour l'espace « Séjourner ».

Sources (lecture seule, sur le Mac de Kenny) :
  - 01_Biens/<bien>/livret/livret.json  : photos et légendes
  - 01_Biens/<bien>/livret/quartier.json : restaurants et balades
  - 03_Operations/livrets/villes/<ville>.json : restaurants et balades quand le bien n'a pas de quartier.json
  - scripts/logements-editorial.json     : titres, textes, capacité, équipements, FAQ, lien Airbnb, position

Ne reprend JAMAIS les blocs essentiel, arriver, contacts, depart, rassurer (codes, wifi, accès).
Les blocs studio (équipements) et autour du livret ont servi à écrire les équipements et la FAQ
de logements-editorial.json à la main : leurs textes bruts portent des détails d'accès (place de
parking numérotée, bip qui ouvre la porte, arrêt de bus au pied de l'immeuble), on ne les copie pas.

Usage : python3 scripts/importer-logements.py   (depuis la racine du dépôt)
"""
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import quote

NOMADAIR = Path.home() / "Desktop" / "Bureau - MacBook Air de Salem" / "NOMADAIR"
BIENS = NOMADAIR / "01_Biens"
VILLES = NOMADAIR / "03_Operations" / "livrets" / "villes"

RACINE = Path(__file__).resolve().parent.parent
EDITORIAL = RACINE / "scripts" / "logements-editorial.json"
SORTIE = RACINE / "lib" / "logements.json"
PHOTOS = RACINE / "public" / "sejourner"
NB_PHOTOS = 6

# Mêmes garde-fous que tests/logements.test.mjs : le script refuse d'écrire un fichier fautif.
INTERDITS = ["—", "–", "!", "problème", "alcool", "alcohol", "superh", "guestlucky", "wifi_mdp",
             "boîte à clés", "key box", "lockbox", "#k=", "/livret/", "digicode", "code"]
MOTIFS = [re.compile(r"\b(bâtiment|building|porte|door|étage|floor)\s+[A-Z]?\d", re.I),
          re.compile(r"\b\d{1,3},? (avenue|rue|boulevard)", re.I)]
CHAMPS_URL = {"carte", "airbnbUrl", "src"}


def lire(p: Path):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def carte(requete: str) -> str:
    return "https://www.google.com/maps/search/?api=1&query=" + quote(requete)


def sans_urls(v):
    if isinstance(v, dict):
        return {k: sans_urls(x) for k, x in v.items() if k not in CHAMPS_URL}
    if isinstance(v, list):
        return [sans_urls(x) for x in v]
    return v


def harmoniser_anglais(v):
    """Textes anglais d'une seule voix (Ruling 25) : « Guéliz » partout, apostrophes droites.
    Touche aussi les restaurants et balades venus des fiches quartier/ville, sans modifier ces sources."""
    if isinstance(v, dict):
        if set(v) == {"fr", "en"} and isinstance(v["en"], str):
            return {"fr": v["fr"], "en": v["en"].replace("Gueliz", "Guéliz").replace("’", "'")}
        return {k: harmoniser_anglais(x) for k, x in v.items()}
    if isinstance(v, list):
        return [harmoniser_anglais(x) for x in v]
    return v


def verifier(logements, livrets):
    texte = json.dumps(sans_urls(logements), ensure_ascii=False)
    bas = texte.lower()
    erreurs = [f"contient « {m} »" for m in INTERDITS if m in bas]
    erreurs += [f"motif {m.pattern} : {m.search(texte).group(0)}" for m in MOTIFS if m.search(texte)]
    complet = json.dumps(logements, ensure_ascii=False)
    for livret in livrets:
        mdp = (livret.get("essentiel") or {}).get("wifi_mdp")
        if mdp and mdp in complet:
            erreurs.append("un mot de passe wifi est présent")
    if erreurs:
        sys.exit("Refusé, rien n'est écrit :\n  " + "\n  ".join(erreurs))


def photos(slug: str, ed: dict, livret: dict, dossier_livret: Path, copier: bool):
    """Couverture d'abord, puis les photos du livret, puis celles ajoutées à la main, jusqu'à 6."""
    legendes = {p["fichier"]: p["legende"] for p in livret.get("photos", [])}
    legendes.update(ed.get("photos_alt", {}))
    ordre = [livret["photo_couverture"]] + [p["fichier"] for p in livret.get("photos", [])] + ed.get("photos_en_plus", [])
    choisies = list(dict.fromkeys(ordre))[:NB_PHOTOS]
    if len(choisies) != NB_PHOTOS:
        sys.exit(f"{slug} : {len(choisies)} photos au lieu de {NB_PHOTOS}")
    source = (dossier_livret / livret["photos_dossier"]).resolve()
    cible = PHOTOS / slug
    sortie = []
    for i, fichier in enumerate(choisies, start=1):
        if fichier not in legendes:
            sys.exit(f"{slug} : pas de texte alternatif pour {fichier}")
        nom = f"{i:02d}.jpg"
        if copier:
            cible.mkdir(parents=True, exist_ok=True)
            subprocess.run(["sips", "--resampleWidth", "1600", "-s", "format", "jpeg", "-s", "formatOptions", "78",
                            str(source / fichier), "--out", str(cible / nom)], check=True, capture_output=True)
        sortie.append({"src": f"/sejourner/{slug}/{nom}", "alt": legendes[fichier], "_source": fichier})
    return sortie


def restos_et_balades(ed: dict, dossier_livret: Path):
    if ed.get("ville_restos"):
        q = lire(VILLES / f"{ed['ville_restos']}.json")
    else:
        q = lire(dossier_livret / "quartier.json")
    restos = [{
        "nom": r["nom"],
        "type": q["categories"][r["cat"]],
        "texte": r["texte"],
        "carte": carte(r["maps"]),
    } for r in q["restos"]]
    exclues = set(ed.get("balades_exclues", []))
    balades = [{
        "nom": b["nom"],
        "texte": b["texte"],
        "temps": b["temps"],
        "carte": carte(b["maps"]),
    } for b in q["balades"] if b["nom"]["fr"] not in exclues]
    return restos, balades


def main():
    copier = "--sans-photos" not in sys.argv
    editorial = lire(EDITORIAL)["logements"]
    logements, livrets, choix_photos = [], [], {}
    for ed in editorial:
        dossier_livret = BIENS / ed["bien"] / "livret"
        livret = lire(dossier_livret / "livret.json")
        livrets.append(livret)
        restos, balades = restos_et_balades(ed, dossier_livret)
        ph = photos(ed["slug"], ed, livret, dossier_livret, copier)
        choix_photos[ed["slug"]] = [p.pop("_source") for p in ph]
        logements.append({
            "slug": ed["slug"],
            "ville": ed["ville"],
            "pays": ed["pays"],
            "quartier": ed["quartier"],
            "titre": ed["titre"],
            "description": ed["description"],
            "h1": ed["h1"],
            "angle": ed["angle"],
            "intro": ed["intro"],
            "airbnbUrl": ed["airbnbUrl"],
            "capacite": ed["capacite"],
            "equipements": ed["equipements"],
            "photos": ph,
            "restos": restos,
            "balades": balades,
            "faq": ed["faq"],
            "geo": {"lat": round(ed["geo"]["lat"], 2), "lng": round(ed["geo"]["lng"], 2)},
        })
    logements = harmoniser_anglais(logements)
    verifier(logements, livrets)
    SORTIE.write_text(json.dumps(logements, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for slug, fichiers in choix_photos.items():
        print(f"{slug} : {', '.join(fichiers)}")
    print(f"{len(logements)} logements écrits dans {SORTIE.relative_to(RACINE)}")


if __name__ == "__main__":
    main()
