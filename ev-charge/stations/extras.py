import math
from datetime import timedelta
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Booking, Charger, FaultReport

FAULT_WINDOW_HOURS = 2   # itne ghante ki reports ginenge
FAULT_LIMIT = 2          # itne alag users report karein to charger faulty


class ChargerInfo(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        charger = get_object_or_404(Charger, pk=pk)
        now = timezone.now()

        upcoming = (Booking.objects
                    .filter(charger=charger, status="booked", end_time__gt=now)
                    .order_by("start_time"))

        # back-to-back bookings jodte hue pata karo charger kab free hoga
        free_at = now
        for b in upcoming:
            if b.start_time <= free_at:
                free_at = max(free_at, b.end_time)
            else:
                break
        waiting = math.ceil((free_at - now).total_seconds() / 60)

        since = now - timedelta(hours=FAULT_WINDOW_HOURS)
        reports = (FaultReport.objects
                   .filter(charger=charger, created_at__gte=since)
                   .values("user").distinct().count())

        return Response({
            "waiting_minutes": waiting,
            "upcoming_bookings": upcoming.count(),
            "recent_fault_reports": reports,
        })


class ReportFault(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        charger = get_object_or_404(Charger, pk=pk)
        since = timezone.now() - timedelta(hours=FAULT_WINDOW_HOURS)

        if FaultReport.objects.filter(
                charger=charger, user=request.user, created_at__gte=since).exists():
            return Response(
                {"detail": "Aapne is charger ki report pehle hi kar di hai."}, status=400)

        FaultReport.objects.create(charger=charger, user=request.user)
        users = (FaultReport.objects
                 .filter(charger=charger, created_at__gte=since)
                 .values("user").distinct().count())

        if users >= FAULT_LIMIT and charger.status != "faulty":
            charger.status = "faulty"
            charger.save(update_fields=["status"])

        return Response({"reports": users, "status": charger.status})


class CompleteBooking(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        booking = get_object_or_404(
            Booking.objects.select_related("charger__station"),
            pk=pk, user=request.user, status="booked")

        if booking.start_time > timezone.now():
            return Response(
                {"detail": "Charging ka time abhi shuru nahi hua."}, status=400)

        booking.status = "completed"
        booking.save(update_fields=["status"])

        station = booking.charger.station
        station.last_successful_charge = timezone.now()
        station.save(update_fields=["last_successful_charge"])
        return Response({"status": "completed"})