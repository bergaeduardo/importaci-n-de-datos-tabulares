from django.urls import path
from .views import import_tabular_data, execute_procedure

urlpatterns = [
    path('import_data/', import_tabular_data, name='import_tabular_data'),
    path('execute_procedure/', execute_procedure, name='execute_procedure'),
]
