from glob import glob

from setuptools import find_packages, setup

package_name = 'chronometrage'

setup(
    name=package_name,
    version='0.1.0',
    packages=find_packages(exclude=['test']),
    data_files=[
        ('share/ament_index/resource_index/packages',
            ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
        ('share/' + package_name + '/config', glob('config/*.yaml')),
        ('share/' + package_name + '/launch', glob('launch/*.py')),
    ],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='euridice',
    maintainer_email='todo@todo.todo',
    description='Nombre de tours et chronométrage du PEPS Trike',
    license='TODO: License declaration',
    extras_require={
        'test': [
            'pytest',
        ],
    },
    entry_points={
        'console_scripts': [
            'noeud_chronometrage = chronometrage.noeud_chronometrage:main',
            'analyse_csv = chronometrage.analyse_csv:main',
            'simulateur_gps = chronometrage.simulateur_gps:main',
        ],
    },
)
