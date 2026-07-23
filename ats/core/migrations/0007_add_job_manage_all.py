from django.db import migrations

# JOR.MANAGE_ALL: edit or delete any job opening request, regardless of owner.
# Deliberately granted to no group (deny-by-default, as with the rest of the
# catalog): an admin assigns it per group or per user in Django admin.
# Codename is inlined so later catalog edits cannot change what this
# migration did.
CODENAME = "ats_job_manage_all"
NAME = "JOR.MANAGE_ALL — Edit or delete any request"


def forward(apps, schema_editor):
    Permission = apps.get_model("auth", "Permission")
    ContentType = apps.get_model("contenttypes", "ContentType")

    content_type, _ = ContentType.objects.get_or_create(app_label="core", model="operation")
    Permission.objects.get_or_create(
        content_type=content_type,
        codename=CODENAME,
        defaults={"name": NAME},
    )


def reverse(apps, schema_editor):
    Permission = apps.get_model("auth", "Permission")
    ContentType = apps.get_model("contenttypes", "ContentType")

    content_type = ContentType.objects.filter(app_label="core", model="operation").first()
    if content_type is not None:
        # Cascades to any group/user m2m rows granted since, as in 0005.
        Permission.objects.filter(content_type=content_type, codename=CODENAME).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0006_alter_operation_options"),
    ]

    operations = [
        migrations.RunPython(forward, reverse),
    ]
