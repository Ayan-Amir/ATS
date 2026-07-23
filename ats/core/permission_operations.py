# Operation codenames, grouped by module per the CATS Permission Matrix.
# Each codename is the snake_case form of the matrix's dotted Permission ID
# prefixed with ``ats_`` to distinguish these custom operation permissions
# from Django's built-in model CRUD permissions (JOR.CREATE -> ats_job_create);
# the human-readable name keeps the original ID.
# Any operation NOT attached to a Group in the seed migration is denied to
# everyone by default (deny-by-default).
OPERATIONS: list[tuple[str, str]] = [
    # Job Card Templates
    ("ats_tpl_view", "TPL.VIEW — View templates"),
    # Job Opening Requests
    ("ats_job_view_own", "JOR.VIEW_OWN — View own requests"),
    ("ats_job_view_all", "JOR.VIEW_ALL — View all requests"),
    ("ats_job_create", "JOR.CREATE — Create request"),
    ("ats_job_edit_draft", "JOR.EDIT_DRAFT — Edit draft request"),
    ("ats_job_manage_all", "JOR.MANAGE_ALL — Edit or delete any request"),
    ("ats_job_submit", "JOR.SUBMIT — Submit for approval"),
    ("ats_job_approve", "JOR.APPROVE — Approve request"),
    ("ats_job_request_revision", "JOR.REQUEST_REVISION — Request revision"),
    ("ats_job_assign_recruiter", "JOR.ASSIGN_RECRUITER — Assign recruiter"),
    ("ats_job_assign_interviewer", "JOR.ASSIGN_INTERVIEWER — Assign interviewer"),
    # Job Postings
    ("ats_post_view", "POST.VIEW — View job postings"),
    ("ats_post_edit", "POST.EDIT — Edit job posting"),
    ("ats_post_configure_stages", "POST.CONFIGURE_STAGES — Configure pipeline stages"),
    ("ats_post_close", "POST.CLOSE — Close job posting"),
    ("ats_post_reopen", "POST.REOPEN — Reopen job posting"),
    # Candidate Applications
    ("ats_app_view_assigned", "APP.VIEW_ASSIGNED — View assigned applications"),
    ("ats_app_view_all", "APP.VIEW_ALL — View all applications"),
    ("ats_app_view_ai_score", "APP.VIEW_AI_SCORE — View AI match score"),
    ("ats_app_view_resume", "APP.VIEW_RESUME — View resume"),
    ("ats_app_view_assessment", "APP.VIEW_ASSESSMENT — View assessment results"),
    ("ats_app_download_resume", "APP.DOWNLOAD_RESUME — Download resume"),
    # Kanban Pipeline
    ("ats_kan_view", "KAN.VIEW — View Kanban board"),
    ("ats_kan_manage", "KAN.MANAGE — Manage Kanban board"),
    # Interview Scheduling
    ("ats_int_manage_own_avail", "INT.MANAGE_OWN_AVAIL — Manage own availability"),
    ("ats_int_view_avail", "INT.VIEW_AVAIL — View interviewer availability"),
    ("ats_int_book_slot", "INT.BOOK_SLOT — Book interview slot"),
    ("ats_int_cancel_interview", "INT.CANCEL_INTERVIEW — Cancel interview"),
    ("ats_int_reschedule", "INT.RESCHEDULE — Reschedule interview"),
    # Scorecards
    ("ats_scr_submit_own", "SCR.SUBMIT_OWN — Submit own scorecard"),
    ("ats_scr_view_own", "SCR.VIEW_OWN — View own scorecards"),
    ("ats_scr_view_all", "SCR.VIEW_ALL — View all scorecards"),
    # Onboarding Documents
    ("ats_obd_trigger_request", "OBD.TRIGGER_REQUEST — Trigger document request"),
    ("ats_obd_view_docs", "OBD.VIEW_DOCS — View uploaded documents"),
    ("ats_obd_mark_complete", "OBD.MARK_COMPLETE — Mark documents complete"),
    # Offer Management
    ("ats_ofr_create", "OFR.CREATE — Create offer"),
    ("ats_ofr_view", "OFR.VIEW — View offers"),
    ("ats_ofr_edit", "OFR.EDIT — Edit offer"),
    ("ats_ofr_withdraw", "OFR.WITHDRAW — Withdraw offer"),
    # Referrals
    ("ats_ref_submit", "REF.SUBMIT — Submit referral"),
    ("ats_ref_view_own", "REF.VIEW_OWN — View own referrals"),
    ("ats_ref_view_all", "REF.VIEW_ALL — View all referrals"),
    ("ats_ref_manage_queue", "REF.MANAGE_QUEUE — Manage referral queue"),
    # Analytics & Reporting
    ("ats_rpt_view_dashboard", "RPT.VIEW_DASHBOARD — View live dashboard"),
    ("ats_rpt_view_funnel", "RPT.VIEW_FUNNEL — View funnel reports"),
    ("ats_rpt_view_time_hire", "RPT.VIEW_TIME_HIRE — View time-to-hire metrics"),
    ("ats_rpt_view_source", "RPT.VIEW_SOURCE — View source channel performance"),
    ("ats_rpt_view_recruiter_perf", "RPT.VIEW_RECRUITER_PERF — View recruiter performance"),
    ("ats_rpt_export", "RPT.EXPORT — Export reports"),
    # Audit Log
    ("ats_aud_view", "AUD.VIEW — View audit log"),
    ("ats_aud_export", "AUD.EXPORT — Export audit log"),
    # Notifications
    ("ats_ntf_view", "NTF.VIEW — View notifications"),
    ("ats_ntf_manage_prefs", "NTF.MANAGE_PREFS — Manage notification preferences"),
    # Budget
    ("ats_bdg_manage", "BDG.MANAGE — Manage budget"),
    # Application Question Bank
    ("ats_qbank_manage", "QBANK.MANAGE — Manage application question bank"),
    # System Settings
    ("ats_sys_view_settings", "SYS.VIEW_SETTINGS — View system settings"),
    ("ats_sys_edit_cooldown", "SYS.EDIT_COOLDOWN — Edit rejection cooldown"),
    ("ats_sys_manage_roles", "SYS.MANAGE_ROLES — Manage role definitions"),
    # Candidate portal (not part of the staff permission matrix — kept so the
    # career portal endpoints stay gated for the Candidate group)
    ("ats_job_browse", "Can browse job listings"),
    ("ats_application_submit", "Can apply to jobs"),
    ("ats_document_upload", "Can upload application documents"),
    ("ats_application_track", "Can track application status"),
]
