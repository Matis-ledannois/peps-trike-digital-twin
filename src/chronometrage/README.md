# chronometrage — Nombre de tours et chronométrage

Package ROS 2 (Humble) du jumeau numérique PEPS Trike.

```
GPS (nmea_navsat_driver)  ──/fix──>  noeud_chronometrage  ──/lap──>  API web / interface
ou ros2 bag play              NavSatFix                     interfaces/msg/Lap
ou simulateur_gps
```

Message publié sur `/lap` (`interfaces/msg/Lap`) :
- au **départ** (1er passage de la ligne) : `time = 0.0`, `count = 0`
- à chaque **tour terminé** : `time` = durée du tour en secondes, `count` = nombre de tours

## Principe

La ligne de départ est un segment entre deux points GPS A et B. À chaque nouvelle
position, on regarde si le trajet depuis la position précédente coupe ce segment.
Si oui, le trike a passé la ligne : l'heure exacte du passage est interpolée entre
les deux mesures. 1er passage = départ, puis chaque passage = un tour.

Protections pour les vraies données :
- points sans signal GPS (`status = -1`, position `nan`) ignorés ;
- sauts GPS ignorés (distance impossible depuis le point précédent : plus de 15 m/s + 3 m de marge) ;
- doublons et messages dans le désordre ignorés ;
- anti-rebond : un passage moins de 10 s après le précédent est ignoré ;
- un passage pendant une coupure GPS (plus de 2 s sans point) est signalé comme peu fiable.

## Fichiers

| Fichier | Rôle |
|---|---|
| `chronometrage/logique.py` | Tout le calcul, **sans ROS** (testable sous Windows) |
| `chronometrage/noeud_chronometrage.py` | Nœud ROS 2 : écoute `/fix`, publie `/lap` |
| `chronometrage/simulateur_gps.py` | Nœud ROS 2 : faux GPS sur `/fix` (piste ovale, tours en boucle) |
| `chronometrage/simulation.py` | Génération des fausses positions (sans ROS) |
| `chronometrage/analyse_csv.py` | Outil sans ROS : compte les tours dans un CSV et trace le trajet |
| `outils/bag_vers_csv.py` | Exporte `/fix` d'un enregistrement `bags/` en CSV (sans ROS) |
| `config/chronometrage.yaml` | Paramètres, dont la ligne de départ |
| `launch/chronometrage.launch.py` | Lance le nœud avec la configuration |
| `test/test_logique.py` | Tests (données simulées + enregistrement réel du 3/12) |

## Utilisation avec ROS 2 (dans le conteneur Docker du dépôt)

```sh
cd /home/ros2
colcon build --packages-select interfaces chronometrage
source install/setup.bash

# Terminal 1 : le chronométrage
ros2 launch chronometrage chronometrage.launch.py

# Terminal 2 : une source de positions, au choix
ros2 run chronometrage simulateur_gps                       # faux trike, tours en boucle
ros2 bag play bags/rosbag2_2026_12_03-14_54_56/rosbag2_2026_12_03-14_54_56_0.db3   # balade du 3/12
# (ou le vrai GPS : voir le README principal)

# Terminal 3 : voir les messages publiés
ros2 topic echo /lap
```

Avec le simulateur, un tour dure environ 48,6 s. Avec la balade du 3/12, seul le
départ est détecté (une seule boucle).

## Utilisation sans ROS (Windows)

```sh
cd src/chronometrage
pip install matplotlib pytest
python -m chronometrage.analyse_csv                         # données simulées
python -m chronometrage.analyse_csv test/donnees/gps_2026_12_03-14_54_56.csv
python -m pytest test/
```

Pour exporter un autre enregistrement en CSV : `pip install rosbags`, puis
`python outils/bag_vers_csv.py chemin/vers/fichier.db3 sortie.csv`.

## À faire

- Mettre les coordonnées de la **vraie ligne de départ** dans `config/chronometrage.yaml`
  (la ligne actuelle est provisoire : elle traverse le chemin de la balade du 3/12).
- Enregistrer une balade avec **plusieurs boucles** pour tester le comptage sur du réel.
- Confirmer avec l'équipe le sens de `Lap.time` (durée du dernier tour) et le nom du topic (`/lap`).
- Gérer plusieurs trikes (un nœud par trike, ou un identifiant dans le message).
