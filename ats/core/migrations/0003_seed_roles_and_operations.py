from django.db import migrations

from ats.core.permission_operations import OPERATIONS

# Group names are inlined (not imported from ats.users.constants) so later
# renames/removals of those constants (e.g. GROUP_TA_LEAD) cannot break this
# historical migration — matching the convention in 0005_sync_permission_matrix.
#
# Default operation permissions per role. Any operation NOT listed here is
# attached to no group and is therefore denied to everyone until explicitly
# granted (deny-by-default). Restores the seed removed in commit 254674b so the
# Job Cards flow (which gates every endpoint on these operations) works.
ROLE_OPERATIONS = {
    "Hiring Manager": [
        "job_create",
        "job_view",
        "scorecard_configure",
        "notification_receive",
    ],
    "Talent Acquisition Lead": [
        "job_approve",
        "job_reject",
        "job_view",
        "recruiter_assign",
        "analytics_view",
    ],
    "Recruiter": [
        "job_view",
        "pipeline_manage",
        "interview_schedule",
        "offer_issue",
        "onboarding_trigger",
    ],
    "Interviewer": [
        "availability_manage",
        "scorecard_submit",
    ],
    "Employee": [
        "referral_submit",
        "referral_track",
    ],
    "Candidate": [
        "job_browse",
        "application_submit",
        "document_upload",
        "application_track",
    ],
}


def seed(apps, schema_editor):
    Group = apps.get_model("auth", "Group")
    Permission = apps.get_model("auth", "Permission")
    ContentType = apps.get_model("contenttypes", "ContentType")

    content_type, _ = ContentType.objects.get_or_create(app_label="core", model="operation")

    perms = {}
    for codename, name in OPERATIONS:
        perm, _ = Permission.objects.get_or_create(
            content_type=content_type,
            codename=codename,
            defaults={"name": name},
        )
        perms[codename] = perm

    for group_name, codenames in ROLE_OPERATIONS.items():
        group, _ = Group.objects.get_or_create(name=group_name)
        group.permissions.add(*[perms[c] for c in codenames])


def unseed(apps, schema_editor):
    # Remove the seeded operation permissions from groups. Groups themselves are
    # left intact because other data references them.
    Group = apps.get_model("auth", "Group")
    Permission = apps.get_model("auth", "Permission")
    ContentType = apps.get_model("contenttypes", "ContentType")

    content_type = ContentType.objects.filter(app_label="core", model="operation").first()
    if content_type is None:
        return
    op_perms = list(Permission.objects.filter(content_type=content_type))
    for group_name in ROLE_OPERATIONS:
        group = Group.objects.filter(name=group_name).first()
        if group is not None:
            group.permissions.remove(*op_perms)


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0002_historicalpermissionoverride_and_more"),
        ("auth", "0012_alter_user_first_name_max_length"),
        ("contenttypes", "0002_remove_content_type_name"),
    ]

    operations = [
        migrations.RunPython(seed, unseed),
    ]
