from django.db import migrations

# Seed the "Talent Acquisition Manager" role group:
#   1. Grant it the exact same operation permissions the "Hiring Manager" group
#      holds.
#   2. Create the new BDG.MANAGE (manage budget) operation and grant it ONLY to
#      TA Manager — every other role is denied by default (deny-by-default).
#
# All codenames/names are inlined (not imported from the constants/catalog) so
# later edits to Hiring Manager's grants or the catalog cannot retroactively
# change what this migration historically did — matching the convention in
# 0005_sync_permission_matrix.
TA_MANAGER_GROUP = "Talent Acquisition Manager"

# Snapshot of Hiring Manager's grants as of 0005_sync_permission_matrix.
HIRING_MANAGER_OPERATIONS = [
    "ats_tpl_view",
    "ats_job_view_own",
    "ats_job_create",
    "ats_job_edit_draft",
    "ats_job_submit",
    "ats_post_view",
    "ats_kan_view",
    "ats_app_view_assigned",
    "ats_app_view_ai_score",
    "ats_app_view_resume",
    "ats_app_view_assessment",
    "ats_scr_view_all",
    "ats_ntf_view",
    "ats_ntf_manage_prefs",
]

# New operation, created here and granted only to TA Manager.
BUDGET_CODENAME = "ats_bdg_manage"
BUDGET_NAME = "BDG.MANAGE — Manage budget"


def forward(apps, schema_editor):
    Group = apps.get_model("auth", "Group")
    Permission = apps.get_model("auth", "Permission")
    ContentType = apps.get_model("contenttypes", "ContentType")

    content_type, _ = ContentType.objects.get_or_create(app_label="core", model="operation")

    # Ensure the budget operation exists.
    budget_perm, _ = Permission.objects.get_or_create(
        content_type=content_type,
        codename=BUDGET_CODENAME,
        defaults={"name": BUDGET_NAME},
    )

    hm_perms = list(
        Permission.objects.filter(
            content_type=content_type,
            codename__in=HIRING_MANAGER_OPERATIONS,
        )
    )

    group, _ = Group.objects.get_or_create(name=TA_MANAGER_GROUP)
    group.permissions.add(*hm_perms, budget_perm)


def reverse(apps, schema_editor):
    Group = apps.get_model("auth", "Group")
    Permission = apps.get_model("auth", "Permission")
    ContentType = apps.get_model("contenttypes", "ContentType")

    content_type = ContentType.objects.filter(app_label="core", model="operation").first()
    if content_type is None:
        return

    # Delete the budget operation entirely (it was created by this migration);
    # this cascades to any group/user m2m rows, as in 0005.
    Permission.objects.filter(content_type=content_type, codename=BUDGET_CODENAME).delete()

    # Strip the mirrored Hiring Manager grants; leave the group itself intact in
    # case users or other data reference it.
    group = Group.objects.filter(name=TA_MANAGER_GROUP).first()
    if group is None:
        return
    hm_perms = list(
        Permission.objects.filter(
            content_type=content_type,
            codename__in=HIRING_MANAGER_OPERATIONS,
        )
    )
    group.permissions.remove(*hm_perms)


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0007_add_job_manage_all"),
    ]

    operations = [
        migrations.RunPython(forward, reverse),
    ]
