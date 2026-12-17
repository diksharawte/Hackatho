from django.db import models
from django.contrib.auth.models import User


class Station(models.Model):
    name = models.CharField(max_length=100)
    area = models.CharField(max_length=100)
    latitude = models.FloatField()
    longitude = models.FloatField()
    price_per_unit = models.DecimalField(max_digits=5, decimal_places=2)
    open_time = models.TimeField()
    close_time = models.TimeField()
    last_successful_charge = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.name} ({self.area})"


class Charger(models.Model):
    STATUS = [('available', 'Available'), ('busy', 'Busy'), ('faulty', 'Faulty')]
    station = models.ForeignKey(Station, related_name='chargers', on_delete=models.CASCADE)
    charger_type = models.CharField(max_length=50)   # e.g. AC slow, DC fast
    status = models.CharField(max_length=10, choices=STATUS, default='available')

    def __str__(self):
        return f"{self.station.name} - {self.charger_type}"


class Booking(models.Model):
    STATUS = [('booked', 'Booked'), ('completed', 'Completed'),
              ('cancelled', 'Cancelled'), ('no_show', 'No show')]
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    charger = models.ForeignKey(Charger, on_delete=models.CASCADE)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    status = models.CharField(max_length=10, choices=STATUS, default='booked')


class FaultReport(models.Model):
    charger = models.ForeignKey(Charger, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
