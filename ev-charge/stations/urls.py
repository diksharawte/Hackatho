from django.urls import path
from . import views, bookings
from .extras import ChargerInfo, ReportFault, CompleteBooking
from .extras import ChargerInfo, ReportFault, CompleteBooking
from .best import BestStation

urlpatterns = [
    path("stations/", views.StationList.as_view()),
    path("stations/<int:pk>/", views.StationDetail.as_view()),
    path("register/", views.Register.as_view()),
    path("login/", views.Login.as_view()),
    path("bookings/", bookings.BookingList.as_view()),
    path("bookings/<int:pk>/cancel/", bookings.CancelBooking.as_view()),
    path('chargers/<int:pk>/info/', ChargerInfo.as_view()),
    path('chargers/<int:pk>/report-fault/', ReportFault.as_view()),
    path('bookings/<int:pk>/complete/', CompleteBooking.as_view()),
    path('best-station/', BestStation.as_view()),
]