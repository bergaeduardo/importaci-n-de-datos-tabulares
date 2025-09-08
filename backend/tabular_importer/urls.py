from django.contrib import admin
from django.urls import path, include
from django.views.generic import RedirectView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('importer.urls')),
    # Redirigir la URL raíz a la API
    path('', RedirectView.as_view(url='/api/', permanent=False)),
]
