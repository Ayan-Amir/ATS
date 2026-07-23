from django.contrib import admin

from ats.candidates.models import Application, Stage, StageTransition


@admin.register(Stage)
class StageAdmin(admin.ModelAdmin):
    list_display = ("id", "request", "name", "order", "kind", "round")
    list_filter = ("kind",)


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ("id", "request", "candidate", "current_stage", "is_active", "is_hired")
    list_filter = ("is_active", "is_hired")


@admin.register(StageTransition)
class StageTransitionAdmin(admin.ModelAdmin):
    list_display = ("id", "application", "from_stage", "to_stage", "actor", "trigger", "created_at")
    list_filter = ("trigger",)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
