from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Report(models.Model):
    type = models.CharField(max_length=120, blank=True, null=True)
    severity = models.CharField(max_length=60, blank=True, null=True)
    lat = models.FloatField()
    lng = models.FloatField()
    notes = models.TextField(blank=True, null=True)
    image = models.TextField(blank=True, null=True)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='reports')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Report {self.id} by {self.user}"
