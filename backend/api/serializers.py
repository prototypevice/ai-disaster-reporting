from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Report

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email')

class ReportSerializer(serializers.ModelSerializer):
    username = serializers.ReadOnlyField(source='user.username')

    class Meta:
        model = Report
        fields = ('id', 'type', 'severity', 'lat', 'lng', 'notes', 'image', 'user', 'username', 'created_at')
        read_only_fields = ('user', 'username', 'created_at')
