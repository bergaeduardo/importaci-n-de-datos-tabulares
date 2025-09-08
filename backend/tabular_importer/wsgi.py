"""
WSGI config for tabular_importer project.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'tabular_importer.settings')

application = get_wsgi_application()
