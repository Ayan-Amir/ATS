from django.contrib import admin

from ats.core.models import PermissionOverride


class PermissionOverrideInline(admin.TabularInline):
    model = PermissionOverride
    fk_name = "user"
    fields = ("permission", "state", "reason")
    extra = 0

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "permission":
            kwargs["queryset"] = db_field.remote_field.model.objects.filter(
                content_type__app_label="core",
                content_type__model="operation",
            )
        return super().formfield_for_foreignkey(db_field, request, **kwargs)


@admin.register(PermissionOverride.history.model)
class PermissionOverrideHistoryAdmin(admin.ModelAdmin):
    """Read-only view over the simple-history audit trail of overrides."""

    list_display = (
        "history_date",
        "user",
        "permission",
        "state",
        "history_type",
        "history_user",
    )
    list_filter = ("history_type", "state", "history_date")
    search_fields = ("user__email", "permission__codename")
    date_hierarchy = "history_date"
    ordering = ("-history_date",)

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
