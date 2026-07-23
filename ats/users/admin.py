from django import forms
from django.contrib import admin, messages
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from django.contrib.auth.forms import UserChangeForm as DjangoUserChangeForm
from django.core.exceptions import PermissionDenied
from django.shortcuts import redirect
from django.urls import path, reverse
from django.utils.html import format_html

from ats.core.admin import PermissionOverrideInline
from ats.core.backends import invalidate_perm_cache
from ats.core.models import PermissionOverride
from ats.users.choices import InviteStatus
from ats.users.constants import ALL_ROLE_GROUPS, GROUP_CANDIDATE, STAFF_PORTAL_GROUPS
from ats.users.permissions import user_has_staff_group
from ats.users.services.brevo import BrevoClientError
from ats.users.services.staff_invitation import send_staff_invitation

User = get_user_model()


def validate_single_role(groups_qs):
    role_count = groups_qs.filter(name__in=ALL_ROLE_GROUPS).count()
    if role_count > 1:
        raise forms.ValidationError(
            "A user can only hold one role at a time. Please select a single role."
        )


class UserChangeForm(DjangoUserChangeForm):
    def clean_groups(self):
        groups = self.cleaned_data.get("groups")
        if groups is not None:
            validate_single_role(groups)
        return groups


class UserAddForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ("first_name", "last_name", "email", "groups", "is_active")

    def clean_groups(self):
        groups = self.cleaned_data.get("groups")
        if groups is not None:
            validate_single_role(groups)
        return groups


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    form = UserChangeForm
    add_form = UserAddForm
    inlines = (PermissionOverrideInline,)
    list_display = (
        "id",
        "email",
        "first_name",
        "last_name",
        "invite_status",
        "invitation_actions",
        "is_active",
        "is_staff",
        "is_superuser",
    )
    list_filter = (
        "invite_status",
        "is_active",
        "is_staff",
        "is_superuser",
        "groups",
        "date_joined",
        "last_login",
    )
    actions = ("send_invitation",)
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        (
            "Metadata",
            {
                "fields": ("created_at",),
            },
        ),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                ),
            },
        ),
        ("Name", {"fields": ["first_name", "last_name"]}),
        (
            "Staff invitation",
            {
                "fields": (
                    "invite_status",
                    "invite_sent_at",
                    "invite_accepted_at",
                    "invitation_actions",
                )
            },
        ),
        ("Session", {"fields": ("active_jti",)}),
    )
    readonly_fields = (
        "active_jti",
        "created_at",
        "invite_status",
        "invite_sent_at",
        "invite_accepted_at",
        "invitation_actions",
    )
    ordering = ("email",)
    search_fields = ("=id", "email", "first_name", "last_name")
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "first_name",
                    "last_name",
                    "email",
                    "groups",
                    "is_active",
                ),
            },
        ),
    )

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        if not change:
            obj.set_unusable_password()
            obj.save(update_fields=["password"])

    def save_formset(self, request, form, formset, change):
        if formset.model is not PermissionOverride:
            super().save_formset(request, form, formset, change)
            return

        instances = formset.save(commit=False)
        for obj in formset.deleted_objects:
            obj._history_user = request.user
            obj.delete()
        for obj in instances:
            obj.granted_by = request.user
            obj._history_user = request.user
            obj.save()
        formset.save_m2m()
        invalidate_perm_cache(form.instance)

    def get_fieldsets(self, request, obj=None):
        fieldsets = super().get_fieldsets(request, obj)
        # Hide the send/resend invite row once the invite is accepted.
        if obj is not None and obj.invite_status == InviteStatus.ACCEPTED:
            fieldsets = [
                (name, {**opts, "fields": tuple(f for f in opts["fields"] if f != "invitation_actions")})
                for name, opts in fieldsets
            ]
        return fieldsets

    def get_urls(self):
        custom = [
            path(
                "<path:object_id>/send-invitation/",
                self.admin_site.admin_view(self.send_invitation_view),
                name="users_user_send_invitation",
            ),
        ]
        return custom + super().get_urls()

    def _try_send_invitation(self, request, user) -> bool:
        """Send/resend one staff invite. Posts warning/error messages; returns True if delivered."""
        if not user_has_staff_group(user):
            self.message_user(
                request,
                f"{user.email}: not a staff-portal user; skipped.",
                level=messages.WARNING,
            )
            return False
        try:
            delivered = send_staff_invitation(user)
        except BrevoClientError as exc:
            self.message_user(request, f"{user.email}: send failed ({exc}).", level=messages.ERROR)
            return False
        if not delivered:
            self.message_user(
                request,
                f"{user.email}: invite recorded but email not sent "
                "(check Brevo/activation URL settings).",
                level=messages.WARNING,
            )
            return False
        return True

    def send_invitation_view(self, request, object_id):
        if not self.has_change_permission(request):
            raise PermissionDenied
        user = self.get_object(request, object_id)
        if user is None:
            self.message_user(request, "User not found.", level=messages.ERROR)
            return redirect("admin:users_user_changelist")
        if user.invite_status == InviteStatus.ACCEPTED:
            self.message_user(
                request,
                f"{user.email} has already accepted their invitation.",
                level=messages.WARNING,
            )
            return redirect(
                request.META.get("HTTP_REFERER")
                or reverse("admin:users_user_change", args=[user.pk])
            )
        if self._try_send_invitation(request, user):
            self.message_user(request, f"Invitation sent to {user.email}.", level=messages.SUCCESS)
        return redirect(
            request.META.get("HTTP_REFERER")
            or reverse("admin:users_user_change", args=[user.pk])
        )

    @admin.display(description="Invitation")
    def invitation_actions(self, obj):
        if obj is None or obj.pk is None:
            return "—"
        # An accepted invite is a completed one-way step; no send/resend button.
        if obj.invite_status == InviteStatus.ACCEPTED:
            return "Accepted"
        url = reverse("admin:users_user_send_invitation", args=[obj.pk])
        label = "Send invite" if obj.invite_status == InviteStatus.NONE else "Resend invite"
        return format_html('<a class="button" href="{}">{}</a>', url, label)

    @admin.action(description="Send / resend staff invitation email")
    def send_invitation(self, request, queryset):
        sent = sum(1 for user in queryset if self._try_send_invitation(request, user))
        if sent:
            self.message_user(request, f"Sent {sent} invitation(s).", level=messages.SUCCESS)

    def formfield_for_manytomany(self, db_field, request, **kwargs):
        if db_field.name == "groups":
            kwargs["queryset"] = db_field.remote_field.model.objects.filter(
                name__in=STAFF_PORTAL_GROUPS + (GROUP_CANDIDATE,)
            )
        return super().formfield_for_manytomany(db_field, request, **kwargs)
