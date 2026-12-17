from django.contrib import admin
from .models import Station, Charger, Booking, FaultReport

admin.site.register([Station, Charger, Booking, FaultReport])

