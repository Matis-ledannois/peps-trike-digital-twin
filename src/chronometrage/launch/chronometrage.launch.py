"""Lance le nœud chronometrage avec config/chronometrage.yaml.

    ros2 launch chronometrage chronometrage.launch.py
"""

import os

from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch_ros.actions import Node


def generate_launch_description():
    config = os.path.join(get_package_share_directory('chronometrage'), 'config', 'chronometrage.yaml')
    return LaunchDescription([
        Node(package='chronometrage', executable='noeud_chronometrage', name='chronometrage',
             parameters=[config], output='screen'),
    ])
