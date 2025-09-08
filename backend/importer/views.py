from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db import connection
from .models import Temajusterecodificacion
from .serializers import TabularDataSerializer
from django.db import transaction
import logging
import pyodbc

logger = logging.getLogger(__name__)

@api_view(['POST'])
def import_tabular_data(request):
    # Obtener la dirección IP del cliente
    client_ip = request.META.get('HTTP_X_FORWARDED_FOR')
    if client_ip:
        client_ip = client_ip.split(',')[0]  # Obtener la primera IP en caso de que haya varias
    else:
        client_ip = request.META.get('REMOTE_ADDR')

    print(f"Petición recibida desde la IP: {client_ip}")
    serializer = TabularDataSerializer(data=request.data)
    if serializer.is_valid():
        data = serializer.validated_data['data']

        # Truncate the table if it contains data
        if Temajusterecodificacion.objects.exists():
            with connection.cursor() as cursor:
                cursor.execute("TRUNCATE TABLE temAjusteRecodificacion")
                cursor.execute("TRUNCATE TABLE EB_ProcResults")

        for row in data:
            if len(row) == 3:
                Temajusterecodificacion.objects.create(
                    codigoubicacion=row[0],
                    codigoarticulo=row[1],
                    cantidadajuste=int(row[2])
                )
        return Response({"message": "Data imported successfully"}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def execute_procedure(request):
    try:
        
        with connection.cursor() as cursor:
            result = ""
            table_contents = []
            try:
                cursor.execute("EXEC [EB_RecodificacionV1.2]")
                cursor.execute("SELECT ReturnValue FROM EB_ProcResults")
                
                results = cursor.fetchall()

                if results and results[0][0] != '0':
                    result = str(results[0][0])
                else:
                    result = "Procedimiento ejecutado correctamente, sin errores."

            except Exception as inner_e:
                logger.exception("Error interno en el SP:")
                result = f"Error interno en el SP: {str(inner_e)}"

            finally:
                # Obtener los datos de la tabla temAjusteRecodificacion
                cursor.execute("SELECT CodigoUbicacion, CodigoArticulo, CantidadAjuste, Resultado FROM temAjusteRecodificacion  where Resultado IS NOT NULL")
                
                columns = [col[0] for col in cursor.description]
                table_contents = [dict(zip(columns, row)) for row in cursor.fetchall()]

            return Response({
                "result": result,
                "table_contents": table_contents
            }, status=status.HTTP_200_OK)
    except Exception as e:
        logger.exception("Error al ejecutar el procedimiento:")
        return Response({"detail": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
