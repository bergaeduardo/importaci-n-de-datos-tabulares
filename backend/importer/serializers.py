from rest_framework import serializers

class TemAjusteRecodificacionSerializer(serializers.Serializer):
    CodigoUbicacion = serializers.CharField(max_length=255)
    CodigoArticulo = serializers.CharField(max_length=255)
    CantidadAjuste = serializers.IntegerField()

class TabularDataSerializer(serializers.Serializer):
    data = serializers.ListField(
        child=serializers.ListField(
            child=serializers.CharField()
        )
    )
