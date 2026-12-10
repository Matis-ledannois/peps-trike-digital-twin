"""Exporte les positions GPS (/fix) d'un enregistrement ros2 bag vers un CSV.

Fonctionne SANS ROS (Windows compris) grâce à la librairie `rosbags` :

    pip install rosbags
    python bag_vers_csv.py ../../../bags/rosbag2_2026_12_03-14_54_56/rosbag2_2026_12_03-14_54_56_0.db3 gps.csv

Le CSV obtenu (temps,latitude,longitude,status) s'analyse ensuite avec
`python -m chronometrage.analyse_csv gps.csv`.
"""

import csv
import sqlite3
import sys

from rosbags.typesys import Stores, get_typestore


def main():
    if len(sys.argv) != 3:
        print("Usage : python bag_vers_csv.py fichier.db3 sortie.csv")
        sys.exit(1)
    db, sortie = sys.argv[1], sys.argv[2]

    typestore = get_typestore(Stores.ROS2_HUMBLE)
    connexion = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
    topics = {i: (nom, typ) for i, nom, typ in connexion.execute("select id, name, type from topics")}

    n = 0
    with open(sortie, "w", newline="") as f:
        ecrivain = csv.writer(f)
        ecrivain.writerow(["temps", "latitude", "longitude", "status"])
        for topic_id, _, donnees in connexion.execute(
                "select topic_id, timestamp, data from messages order by timestamp"):
            nom, typ = topics[topic_id]
            if nom != "/fix":
                continue
            msg = typestore.deserialize_cdr(donnees, typ)
            t = msg.header.stamp.sec + msg.header.stamp.nanosec * 1e-9
            ecrivain.writerow([f"{t:.3f}", f"{msg.latitude:.8f}", f"{msg.longitude:.8f}", msg.status.status])
            n += 1
    print(f"{n} positions écrites dans {sortie}")


if __name__ == "__main__":
    main()
