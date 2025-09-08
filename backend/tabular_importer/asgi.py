"""
ASGI config for tabular_importer project.
"""

import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'tabular_importer.settings')

application = get_asgi_application()
