from django.contrib import admin
from .models import Report

@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ('id', 'type', 'severity', 'user', 'created_at')
    list_filter = ('severity',)
