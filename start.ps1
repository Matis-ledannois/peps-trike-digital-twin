# Configuration de l'affichage X11
# xhost +local:docker est à exécuter côté serveur X11 (ex: VcXsrv)

#Pour regler le problème d'exécution de script PowerShell : 
#décommentez la ligne suivante et exécutez-la une fois dans PowerShell en tant qu'administrateur
#Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

# Récupérer le chemin du dossier ROS
$rosPath = "$env:USERPROFILE\OneDrive - JUNIA Grande école d'ingénieurs\Bureau\Matis\JUNIA\HEI 3\Projet handi\peps-trike-digital-twin\"
docker run -it --rm `
    --name ros2_peps-trike `
    --net=host `
    -e DISPLAY="$env:DISPLAY" `
    -v /tmp/.X11-unix:/tmp/.X11-unix `
    -v /dev:/dev `
    -v "${rosPath}:/home/ros2" `
    ros2-peps-trike