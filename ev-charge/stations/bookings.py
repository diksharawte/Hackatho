from datetime import timedelta
from django.db import transaction
from django.db.models import F
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, serializers
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Booking, Charger


class BookingSerializer(serializers.ModelSerializer):
    duration = serializers.ChoiceField(choices=[30, 60], write_only=True)
    station_name = serializers.CharField(source="charger.station.name", read_only=True)
    charger_type = serializers.CharField(source="charger.charger_type", read_only=True)

    class Meta:
        model = Booking
        fields = ["id", "charger", "start_time", "end_time", "status",
                  "duration", "station_name", "charger_type"]
        read_only_fields = ["end_time", "status"]

    def create(self, data):
        user = self.context["request"].user
        start = data["start_time"]
        end = start + timedelta(minutes=data["duration"])

        if start <= timezone.now():
            raise serializers.ValidationError("Future ka time chuno.")

        with transaction.atomic():
            # charger ko lock karo, taaki ek saath do booking na ho
            Charger.objects.filter(pk=data["charger"].pk).update(status=F("status"))
            charger = Charger.objects.select_related("station").get(pk=data["charger"].pk)

            if charger.status == "faulty":
                raise serializers.ValidationError("Yeh charger faulty hai.")

            local_start = timezone.localtime(start)
            local_end = timezone.localtime(end)
            station = charger.station
            if (local_start.date() != local_end.date()
                    or local_start.time() < station.open_time
                    or local_end.time() > station.close_time):
                raise serializers.ValidationError("Station timing ke andar slot chuno.")

            overlap = Booking.objects.filter(
                status="booked", start_time__lt=end, end_time__gt=start)
            if overlap.filter(charger=charger).exists():
                raise serializers.ValidationError("Yeh slot already booked hai.")
            if overlap.filter(user=user).exists():
                raise serializers.ValidationError("Is time pe aapki ek booking pehle se hai.")

            return Booking.objects.create(
                user=user, charger=charger, start_time=start,
                end_time=end, status="booked")


class BookingList(generics.ListCreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (Booking.objects.filter(user=self.request.user)
                .select_related("charger__station").order_by("-start_time"))


class CancelBooking(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        booking = get_object_or_404(
            Booking, pk=pk, user=request.user,
            status="booked", end_time__gt=timezone.now())
        booking.status = "cancelled"
        booking.save(update_fields=["status"])
        return Response({"status": booking.status})