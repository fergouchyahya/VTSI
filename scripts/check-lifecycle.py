"""Vérifie lancement et arrêt des deux commandes interactives sans service résiduel."""
import os
import signal
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path
root=Path(__file__).resolve().parents[1]
for target,port in [('demo',8021),('presentation',8022)]:
    with tempfile.TemporaryFile() as log:
        process=subprocess.Popen(['make',target],cwd=root,env=os.environ|{'BEBOP_PORT':str(port)},stdout=log,stderr=log,start_new_session=True)
        try:
            ready=False
            for _ in range(100):
                try:
                    with urllib.request.urlopen(f'http://127.0.0.1:{port}/api/health',timeout=.3) as response:
                        if response.status==200:ready=True;break
                except OSError:
                    time.sleep(.1)
            if not ready:
                log.seek(0)
                raise RuntimeError(log.read().decode())
            for path in ['/control','/presentation/']:
                with urllib.request.urlopen(f'http://127.0.0.1:{port}'+path) as response:assert response.status==200
        finally:
            os.killpg(process.pid,signal.SIGINT)
            process.wait(timeout=10)
        try:
            urllib.request.urlopen(f'http://127.0.0.1:{port}/api/health',timeout=.3)
        except OSError:
            print(f'make {target} : démarrage, pages et arrêt complet vérifiés sur {port}.')
        else:
            raise AssertionError('Serveur résiduel après arrêt')
