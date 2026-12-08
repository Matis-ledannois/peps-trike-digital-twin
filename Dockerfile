FROM ros:humble-ros-base

ENV DEBIAN_FRONTEND=noninteractive
ENV ROS_DISTRO=humble

# Installation de Rvizz/rqt/outils de base
RUN apt-get update && apt-get install -y \
    ros-${ROS_DISTRO}-rviz2 \
    ros-${ROS_DISTRO}-plotjuggler ros-${ROS_DISTRO}-plotjuggler-ros \
    ros-${ROS_DISTRO}-rqt ros-${ROS_DISTRO}-rqt-common-plugins \
    ros-${ROS_DISTRO}-ros2bag ros-${ROS_DISTRO}-rosbag2* \
    ros-${ROS_DISTRO}-rviz-satellite

# Installation des drivers GPS
RUN apt-get install -y \
    ros-${ROS_DISTRO}-nmea-navsat-driver

# Installation des librairies python
RUN apt-get install -y python3-pip && pip3 install --no-cache-dir fastapi  "uvicorn[standard]"
    

RUN echo "source /opt/ros/${ROS_DISTRO}/setup.bash" >> ~/.bashrc
