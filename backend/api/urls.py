from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ReportViewSet, RegisterView, LoginView, MeView

router = DefaultRouter()
router.register(r'reports', ReportViewSet, basename='report')

urlpatterns = [
    path('', include(router.urls)),
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('me/', MeView.as_view(), name='me'),
]
