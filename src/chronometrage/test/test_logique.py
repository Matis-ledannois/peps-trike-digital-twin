"""Tests de la logique, sans ROS :  python -m pytest test/   (depuis src/chronometrage)."""

import math
import os

from chronometrage.analyse_csv import LIGNE_PAR_DEFAUT, lire_csv
from chronometrage.logique import CompteurTours, croise_la_ligne, gps_vers_metres, metres_vers_gps
from chronometrage.simulation import generer_points

A = (LIGNE_PAR_DEFAUT[0], LIGNE_PAR_DEFAUT[1])
B = (LIGNE_PAR_DEFAUT[2], LIGNE_PAR_DEFAUT[3])
MILIEU = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)
DONNEES_REELLES = os.path.join(os.path.dirname(__file__), "donnees", "gps_2026_12_03-14_54_56.csv")


def compter(points, **options):
    compteur = CompteurTours(A, B, **options)
    evenements = [e for t, lat, lon, ok in points if (e := compteur.ajouter_point(t, lat, lon, ok))]
    return compteur, evenements


def test_conversion_aller_retour():
    lat, lon = metres_vers_gps(123.4, -56.7, 50.63, 3.05)
    x, y = gps_vers_metres(lat, lon, 50.63, 3.05)
    assert abs(x - 123.4) < 1e-6 and abs(y + 56.7) < 1e-6


def test_croisement_simple():
    f, _ = croise_la_ligne((-1, 0), (3, 0), (0, -5), (0, 5))
    assert math.isclose(f, 0.25)
    assert croise_la_ligne((-1, 10), (1, 10), (0, -5), (0, 5)) is None


def test_simulation_5_tours_precis():
    points, duree_reelle = generer_points(*MILIEU)
    compteur, evenements = compter(points)
    tours = [e for e in evenements if e["type"] == "tour"]
    assert evenements[0]["type"] == "depart"
    assert len(tours) == 5
    for e in tours:
        assert abs(e["temps_tour"] - duree_reelle) < 1.0   # exigence du cahier des charges
        assert abs(e["temps_tour"] - duree_reelle) < 0.2   # ce qu'on obtient en pratique
    assert tours[0]["suspect"]                             # coupure GPS au 1er passage
    assert compteur.sauts_gps == 0                         # le bruit normal n'est pas un saut


def test_doublons_ignores():
    points, _ = generer_points(*MILIEU, coupure=None)
    doubles = [p for p in points for _ in range(2)]        # chaque message reçu deux fois
    _, evenements = compter(doubles)
    assert len([e for e in evenements if e["type"] == "tour"]) == 5


def test_donnees_reelles_3_decembre():
    """Balade du 3/12 : une seule boucle qui coupe la ligne une fois, et des sauts GPS à la fin."""
    compteur, evenements = compter(lire_csv(DONNEES_REELLES))
    r = compteur.resultat()
    assert r["points_sans_fix"] == 490
    assert r["sauts_gps_ignores"] >= 3
    assert [e["type"] for e in evenements] == ["depart"]   # aucun faux tour
    assert r["tours"] == 0


def test_sans_filtre_les_sauts_creent_un_faux_tour():
    """Preuve que le filtre sert : sans lui, les sauts de fin d'enregistrement font un faux tour."""
    _, evenements = compter(lire_csv(DONNEES_REELLES), vitesse_max=1e9)
    assert len([e for e in evenements if e["type"] == "tour"]) == 1
