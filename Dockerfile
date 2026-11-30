FROM ros:humble-ros-base

ENV DEBIAN_FRONTEND=noninteractive

# Installation de Rvizz/rqt/outils de base
RUN apt-get update && apt-get install -y \
    ros-humble-rviz2 \
    ros-humble-plotjuggler ros-humble-plotjuggler-ros \
    ros-humble-rqt ros-humble-rqt-common-plugins \
    ros-humble-ros2bag ros-humble-rosbag2*

RUN echo "source /opt/ros/humble/setup.bash" >> ~/.bashrc