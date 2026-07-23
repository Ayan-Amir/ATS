from django.db import migrations

# Sync the operation permissions with the CATS Permission Matrix: drop the old
# coarse operations, create the matrix's snake_case codenames, and grant them
# to the role groups. Every codename carries an ``ats_`` prefix so custom
# operation permissions are distinguishable from Django's built-in model CRUD
# permissions. Codenames/names are inlined (not imported from
# ats.core.permission_operations) so later edits to the catalog cannot change
# what this migration historically did.

# Old operations replaced (or, for scorecard_configure, dropped without a
# matrix equivalent). Deleting the Permission row cascades to group/user m2m
# rows and PermissionOverride rows, which is intended: overrides on retired
# codenames are meaningless.
REMOVED_OPERATIONS: list[tuple[str, str]] = [
    ("job_create", "Can create Job Opening Requests"),
    ("job_approve", "Can approve Job Opening Requests"),
    ("job_reject", "Can reject or request revision on Job Opening Requests"),
    ("job_view", "Can view Job Opening Requests"),
    ("recruiter_assign", "Can assign Recruiters to requisitions"),
    ("pipeline_manage", "Can manage the Kanban pipeline"),
    ("interview_schedule", "Can schedule interviews"),
    ("availability_manage", "Can set interviewer availability"),
    ("scorecard_configure", "Can configure scorecards"),
    ("scorecard_submit", "Can submit scorecards"),
    ("offer_issue", "Can issue offers"),
    ("onboarding_trigger", "Can trigger onboarding"),
    ("analytics_view", "Can view analytics and recruiter performance reports"),
    ("referral_submit", "Can submit referrals"),
    ("referral_track", "Can track referral status"),
    ("notification_receive", "Can receive approval/revision notifications"),
    # Candidate portal codenames, replaced by their ats_-prefixed equivalents.
    ("job_browse", "Can browse job listings"),
    ("application_submit", "Can apply to jobs"),
    ("document_upload", "Can upload application documents"),
    ("application_track", "Can track application status"),
]

ADDED_OPERATIONS: list[tuple[str, str]] = [
    ("ats_tpl_view", "TPL.VIEW — View templates"),
    ("ats_job_view_own", "JOR.VIEW_OWN — View own requests"),
    ("ats_job_view_all", "JOR.VIEW_ALL — View all requests"),
    ("ats_job_create", "JOR.CREATE — Create request"),
    ("ats_job_edit_draft", "JOR.EDIT_DRAFT — Edit draft request"),
    ("ats_job_submit", "JOR.SUBMIT — Submit for approval"),
    ("ats_job_approve", "JOR.APPROVE — Approve request"),
    ("ats_job_request_revision", "JOR.REQUEST_REVISION — Request revision"),
    ("ats_job_assign_recruiter", "JOR.ASSIGN_RECRUITER — Assign recruiter"),
    ("ats_job_assign_interviewer", "JOR.ASSIGN_INTERVIEWER — Assign interviewer"),
    ("ats_post_view", "POST.VIEW — View job postings"),
    ("ats_post_edit", "POST.EDIT — Edit job posting"),
    ("ats_post_configure_stages", "POST.CONFIGURE_STAGES — Configure pipeline stages"),
    ("ats_post_close", "POST.CLOSE — Close job posting"),
    ("ats_post_reopen", "POST.REOPEN — Reopen job posting"),
    ("ats_app_view_assigned", "APP.VIEW_ASSIGNED — View assigned applications"),
    ("ats_app_view_all", "APP.VIEW_ALL — View all applications"),
    ("ats_app_view_ai_score", "APP.VIEW_AI_SCORE — View AI match score"),
    ("ats_app_view_resume", "APP.VIEW_RESUME — View resume"),
    ("ats_app_view_assessment", "APP.VIEW_ASSESSMENT — View assessment results"),
    ("ats_app_download_resume", "APP.DOWNLOAD_RESUME — Download resume"),
    ("ats_kan_view", "KAN.VIEW — View Kanban board"),
    ("ats_kan_manage", "KAN.MANAGE — Manage Kanban board"),
    ("ats_int_manage_own_avail", "INT.MANAGE_OWN_AVAIL — Manage own availability"),
    ("ats_int_view_avail", "INT.VIEW_AVAIL — View interviewer availability"),
    ("ats_int_book_slot", "INT.BOOK_SLOT — Book interview slot"),
    ("ats_int_cancel_interview", "INT.CANCEL_INTERVIEW — Cancel interview"),
    ("ats_int_reschedule", "INT.RESCHEDULE — Reschedule interview"),
    ("ats_scr_submit_own", "SCR.SUBMIT_OWN — Submit own scorecard"),
    ("ats_scr_view_own", "SCR.VIEW_OWN — View own scorecards"),
    ("ats_scr_view_all", "SCR.VIEW_ALL — View all scorecards"),
    ("ats_obd_trigger_request", "OBD.TRIGGER_REQUEST — Trigger document request"),
    ("ats_obd_view_docs", "OBD.VIEW_DOCS — View uploaded documents"),
    ("ats_obd_mark_complete", "OBD.MARK_COMPLETE — Mark documents complete"),
    ("ats_ofr_create", "OFR.CREATE — Create offer"),
    ("ats_ofr_view", "OFR.VIEW — View offers"),
    ("ats_ofr_edit", "OFR.EDIT — Edit offer"),
    ("ats_ofr_withdraw", "OFR.WITHDRAW — Withdraw offer"),
    ("ats_ref_submit", "REF.SUBMIT — Submit referral"),
    ("ats_ref_view_own", "REF.VIEW_OWN — View own referrals"),
    ("ats_ref_view_all", "REF.VIEW_ALL — View all referrals"),
    ("ats_ref_manage_queue", "REF.MANAGE_QUEUE — Manage referral queue"),
    ("ats_rpt_view_dashboard", "RPT.VIEW_DASHBOARD — View live dashboard"),
    ("ats_rpt_view_funnel", "RPT.VIEW_FUNNEL — View funnel reports"),
    ("ats_rpt_view_time_hire", "RPT.VIEW_TIME_HIRE — View time-to-hire metrics"),
    ("ats_rpt_view_source", "RPT.VIEW_SOURCE — View source channel performance"),
    ("ats_rpt_view_recruiter_perf", "RPT.VIEW_RECRUITER_PERF — View recruiter performance"),
    ("ats_rpt_export", "RPT.EXPORT — Export reports"),
    ("ats_aud_view", "AUD.VIEW — View audit log"),
    ("ats_aud_export", "AUD.EXPORT — Export audit log"),
    ("ats_ntf_view", "NTF.VIEW — View notifications"),
    ("ats_ntf_manage_prefs", "NTF.MANAGE_PREFS — Manage notification preferences"),
    ("ats_sys_view_settings", "SYS.VIEW_SETTINGS — View system settings"),
    ("ats_sys_edit_cooldown", "SYS.EDIT_COOLDOWN — Edit rejection cooldown"),
    ("ats_sys_manage_roles", "SYS.MANAGE_ROLES — Manage role definitions"),
    ("ats_job_browse", "Can browse job listings"),
    ("ats_application_submit", "Can apply to jobs"),
    ("ats_document_upload", "Can upload application documents"),
    ("ats_application_track", "Can track application status"),
]

# Default grants per role group. The matrix document defines the permission
# catalog only; this mapping is the agreed CATS default. TA Lead also holds the
# SYS/AUD permissions because there is no separate admin group. Anything not
# listed is created but granted to no group (deny-by-default).
ROLE_OPERATIONS = {
    "Hiring Manager": [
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
    ],
    "Talent Acquisition Lead": [
        "ats_tpl_view",
        "ats_job_view_own",
        "ats_job_view_all",
        "ats_job_approve",
        "ats_job_request_revision",
        "ats_job_assign_recruiter",
        "ats_post_view",
        "ats_post_edit",
        "ats_post_configure_stages",
        "ats_post_close",
        "ats_post_reopen",
        "ats_app_view_assigned",
        "ats_app_view_all",
        "ats_app_view_ai_score",
        "ats_app_view_resume",
        "ats_app_view_assessment",
        "ats_app_download_resume",
        "ats_kan_view",
        "ats_kan_manage",
        "ats_int_view_avail",
        "ats_scr_view_all",
        "ats_ofr_view",
        "ats_ref_view_all",
        "ats_ref_manage_queue",
        "ats_rpt_view_dashboard",
        "ats_rpt_view_funnel",
        "ats_rpt_view_time_hire",
        "ats_rpt_view_source",
        "ats_rpt_view_recruiter_perf",
        "ats_rpt_export",
        "ats_aud_view",
        "ats_aud_export",
        "ats_ntf_view",
        "ats_ntf_manage_prefs",
        "ats_sys_view_settings",
        "ats_sys_edit_cooldown",
        "ats_sys_manage_roles",
    ],
    "Recruiter": [
        "ats_job_view_own",
        "ats_job_view_all",
        "ats_job_assign_interviewer",
        "ats_post_view",
        "ats_post_edit",
        "ats_post_configure_stages",
        "ats_post_close",
        "ats_post_reopen",
        "ats_app_view_assigned",
        "ats_app_view_ai_score",
        "ats_app_view_resume",
        "ats_app_view_assessment",
        "ats_app_download_resume",
        "ats_kan_view",
        "ats_kan_manage",
        "ats_int_view_avail",
        "ats_int_book_slot",
        "ats_int_cancel_interview",
        "ats_int_reschedule",
        "ats_scr_view_all",
        "ats_obd_trigger_request",
        "ats_obd_view_docs",
        "ats_obd_mark_complete",
        "ats_ofr_create",
        "ats_ofr_view",
        "ats_ofr_edit",
        "ats_ofr_withdraw",
        "ats_rpt_view_dashboard",
        "ats_ntf_view",
        "ats_ntf_manage_prefs",
    ],
    "Interviewer": [
        "ats_int_manage_own_avail",
        "ats_scr_submit_own",
        "ats_scr_view_own",
        "ats_app_view_assigned",
        "ats_app_view_resume",
        "ats_app_view_assessment",
        "ats_ntf_view",
        "ats_ntf_manage_prefs",
    ],
    "Employee": [
        "ats_ref_submit",
        "ats_ref_view_own",
        "ats_ntf_view",
        "ats_ntf_manage_prefs",
    ],
    "Candidate": [
        "ats_job_browse",
        "ats_application_submit",
        "ats_document_upload",
        "ats_application_track",
    ],
}

# The 0003 seed, needed to restore grants of the old operations on reverse.
OLD_ROLE_OPERATIONS = {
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


def _sync(apps, removed, added, role_operations):
    Group = apps.get_model("auth", "Group")
    Permission = apps.get_model("auth", "Permission")
    ContentType = apps.get_model("contenttypes", "ContentType")

    content_type, _ = ContentType.objects.get_or_create(app_label="core", model="operation")

    Permission.objects.filter(
        content_type=content_type,
        codename__in=[codename for codename, _ in removed],
    ).delete()

    perms = {}
    for codename, name in added:
        perm, _ = Permission.objects.get_or_create(
            content_type=content_type,
            codename=codename,
            defaults={"name": name},
        )
        perms[codename] = perm

    for group_name, codenames in role_operations.items():
        group, _ = Group.objects.get_or_create(name=group_name)
        group.permissions.add(*[perms[c] for c in codenames])


def forward(apps, schema_editor):
    _sync(apps, removed=REMOVED_OPERATIONS, added=ADDED_OPERATIONS, role_operations=ROLE_OPERATIONS)


def reverse(apps, schema_editor):
    _sync(apps, removed=ADDED_OPERATIONS, added=REMOVED_OPERATIONS, role_operations=OLD_ROLE_OPERATIONS)


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0004_alter_operation_options"),
    ]

    operations = [
        migrations.RunPython(forward, reverse),
    ]
