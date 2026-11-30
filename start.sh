#/bin/bash
xhost +local:docker

docker run -it --rm \
    --name ros2_peps-trike \
    --net=host \
    -e DISPLAY=$DISPLAY \
    -v /tmp/.X11-unix:/tmp/.X11-unix \
    -v /dev:/dev \
    -v /home/$USER/ros2_peps-trike:/home/ros2\
    ros2-peps-trike

