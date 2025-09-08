from django.db import models

class Temajusterecodificacion(models.Model):
    estado = models.IntegerField(db_column='Estado', blank=True, null=True)  # Field name made lowercase.    
    idubicacion = models.IntegerField(db_column='IdUbicacion', blank=True, null=True)  # Field name made lowercase.
    idarticulo = models.IntegerField(db_column='IdArticulo', blank=True, null=True)  # Field name made lowercase.
    resultado = models.CharField(db_column='Resultado', max_length=300, blank=True, null=True)  # Field name made lowercase.
    codigoubicacion = models.CharField(db_column='CodigoUbicacion', max_length=300, blank=True, null=True)  # Field name made lowercase.
    codigoarticulo = models.CharField(db_column='CodigoArticulo', max_length=300, blank=True, null=True)  # Field name made lowercase.
    cantidadajuste = models.IntegerField(db_column='CantidadAjuste', blank=True, null=True)  # Field name made lowercase.
    cantidadanterior = models.IntegerField(db_column='CantidadAnterior', blank=True, null=True)  # Field name made lowercase.
    fila = models.IntegerField(db_column='Fila', blank=True, null=True)  # Field name made lowercase.

    def __str__(self):
        return f"{self.codigoubicacion} - {self.codigoarticulo}"
    class Meta:
        managed = False
        db_table = 'temAjusteRecodificacion'
