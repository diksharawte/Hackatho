import math
from django.utils import timezone
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Booking, Station

W_DISTANCE = 3     # har km ke liye
W_WAITING = 1      # har minute ke liye
W_PRICE = 0.5      # har rupaye ke liye


def distance_km(lat1, lon1, lat2, lon2):
    r = 6371
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = p2 - p1
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def waiting_minutes(charger, now):
    upcoming = (Booking.objects
                .filter(charger=charger, status="booked", end_time__gt=now)
                .order_by("start_time"))
    free_at = now
    for b in upcoming:
        if b.start_time <= free_at:
            free_at = max(free_at, b.end_time)
        else:
            break
    return math.ceil((free_at - now).total_seconds() / 60)


class BestStation(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        try:
            lat = float(request.query_params["lat"])
            lng = float(request.query_params["lng"])
        except (KeyError, ValueError):
            return Response({"detail": "lat aur lng do."}, status=400)

        now = timezone.now()
        now_time = timezone.localtime(now).time()
        results = []

        stations = Station.objects.prefetch_related("chargers").all()
        for s in stations:
            if not (s.open_time <= now_time <= s.close_time):
                continue
            usable = [c for c in s.chargers.all() if c.status != "faulty"]
            if not usable:
                continue

            wait = min(waiting_minutes(c, now) for c in usable)
            dist = distance_km(lat, lng, s.latitude, s.longitude)
            score = dist * W_DISTANCE + wait * W_WAITING + float(s.price_per_unit) * W_PRICE

            results.append({
                "id": s.id,
                "name": s.name,
                "area": s.area,
                "latitude": s.latitude,
                "longitude": s.longitude,
                "distance_km": round(dist, 1),
                "waiting_minutes": wait,
                "price_per_unit": str(s.price_per_unit),
                "score": round(score, 1),
            })

        results.sort(key=lambda r: r["score"])
        return Response(results[:3])