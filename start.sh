#/bin/bash
xhost +local:docker

# Ajouter ça pour se connecter au GPS
# --device=/dev/ttyUSB0 \
docker run -it --rm \
    --name ros2_peps-trike \
    --net=host \
    -e DISPLAY=$DISPLAY \
    -v /tmp/.X11-unix:/tmp/.X11-unix \
    -v /dev:/dev \
    -v /home/$USER/Documents/ros:/home/ros2\
    ros2-peps-trike

