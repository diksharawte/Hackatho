from rest_framework import generics
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken
from rest_framework.response import Response
from .models import Station
from .serializers import StationSerializer, RegisterSerializer


def user_data(user):
    token, _ = Token.objects.get_or_create(user=user)
    return {"token": token.key, "username": user.username, "is_admin": user.is_staff}


class StationList(generics.ListAPIView):
    queryset = Station.objects.prefetch_related("chargers")
    serializer_class = StationSerializer


class StationDetail(generics.RetrieveAPIView):
    queryset = Station.objects.prefetch_related("chargers")
    serializer_class = StationSerializer


class Register(generics.CreateAPIView):
    authentication_classes = []
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(user_data(serializer.save()), status=201)


class Login(ObtainAuthToken):
    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        return Response(user_data(serializer.validated_data["user"]))
