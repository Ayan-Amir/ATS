from django.db import migrations

# Grant JOR.MANAGE_ALL to the "Talent Acquisition Manager" role.
#
# 0007 created the ats_job_manage_all operation but deliberately granted it to no
# group (deny-by-default). The TA Manager review flow (editing a submitted
# request's recruiter/strategy and any HM's request) depends on this permission:
#   - the frontend gates the recruiter/strategy fields on it, and
#   - JobOpeningRequestDetailView.get_object() rejects cross-owner edits without it.
#
# Codenames/names are inlined (not imported from the catalog) so later edits
# cannot change what this migration historically did — matching 0005 and 0008.
TA_MANAGER_GROUP = "Talent Acquisition Manager"
MANAGE_ALL_CODENAME = "ats_job_manage_all"


def forward(apps, schema_editor):
    Group = apps.get_model("auth", "Group")
    Permission = apps.get_model("auth", "Permission")
    ContentType = apps.get_model("contenttypes", "ContentType")

    content_type, _ = ContentType.objects.get_or_create(app_label="core", model="operation")
    manage_all_perm = Permission.objects.filter(
        content_type=content_type,
        codename=MANAGE_ALL_CODENAME,
    ).first()
    if manage_all_perm is None:
        return

    group, _ = Group.objects.get_or_create(name=TA_MANAGER_GROUP)
    group.permissions.add(manage_all_perm)


def reverse(apps, schema_editor):
    Group = apps.get_model("auth", "Group")
    Permission = apps.get_model("auth", "Permission")
    ContentType = apps.get_model("contenttypes", "ContentType")

    content_type = ContentType.objects.filter(app_label="core", model="operation").first()
    if content_type is None:
        return
    manage_all_perm = Permission.objects.filter(
        content_type=content_type,
        codename=MANAGE_ALL_CODENAME,
    ).first()
    group = Group.objects.filter(name=TA_MANAGER_GROUP).first()
    if manage_all_perm is None or group is None:
        return
    group.permissions.remove(manage_all_perm)


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0009_alter_operation_options"),
    ]

    operations = [
        migrations.RunPython(forward, reverse),
    ]
