import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("candidates", "0001_initial"),
        ("jobs", "0001_initial"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.AddField(
            model_name="application",
            name="request",
            field=models.ForeignKey(
                help_text="Job opening this person is in the pipeline for.",
                on_delete=django.db.models.deletion.CASCADE,
                related_name="applications",
                to="jobs.jobopeningrequest",
            ),
        ),
        migrations.AddField(
            model_name="historicalapplication",
            name="candidate",
            field=models.ForeignKey(
                blank=True,
                db_constraint=False,
                help_text="Candidate user. One application per candidate per job opening.",
                null=True,
                on_delete=django.db.models.deletion.DO_NOTHING,
                related_name="+",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AddField(
            model_name="historicalapplication",
            name="history_user",
            field=models.ForeignKey(
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="+",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AddField(
            model_name="historicalapplication",
            name="request",
            field=models.ForeignKey(
                blank=True,
                db_constraint=False,
                help_text="Job opening this person is in the pipeline for.",
                null=True,
                on_delete=django.db.models.deletion.DO_NOTHING,
                related_name="+",
                to="jobs.jobopeningrequest",
            ),
        ),
        migrations.AddField(
            model_name="stage",
            name="request",
            field=models.ForeignKey(
                help_text="Job opening this Kanban column belongs to. Stages are usually created when TA approves the request.",
                on_delete=django.db.models.deletion.CASCADE,
                related_name="stages",
                to="jobs.jobopeningrequest",
            ),
        ),
        migrations.AddField(
            model_name="stage",
            name="round",
            field=models.ForeignKey(
                blank=True,
                help_text="Required for interview columns: the HM-defined round. Leave blank for Offer and Cancellation.",
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="stages",
                to="jobs.interviewround",
            ),
        ),
        migrations.AddField(
            model_name="historicalapplication",
            name="current_stage",
            field=models.ForeignKey(
                blank=True,
                db_constraint=False,
                help_text="Current Kanban column. Set by recruiter move, verdict auto-move, or job close.",
                null=True,
                on_delete=django.db.models.deletion.DO_NOTHING,
                related_name="+",
                to="candidates.stage",
            ),
        ),
        migrations.AddField(
            model_name="application",
            name="current_stage",
            field=models.ForeignKey(
                blank=True,
                help_text="Current Kanban column. Set by recruiter move, verdict auto-move, or job close.",
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="applications",
                to="candidates.stage",
            ),
        ),
        migrations.AddField(
            model_name="stagetransition",
            name="actor",
            field=models.ForeignKey(
                blank=True,
                help_text="Null actor = System-actioned.",
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="stage_transitions",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AddField(
            model_name="stagetransition",
            name="application",
            field=models.ForeignKey(
                help_text="Application that moved.",
                on_delete=django.db.models.deletion.CASCADE,
                related_name="transitions",
                to="candidates.application",
            ),
        ),
        migrations.AddField(
            model_name="stagetransition",
            name="from_stage",
            field=models.ForeignKey(
                blank=True,
                help_text="Previous column (empty on first move onto the board).",
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="transitions_from",
                to="candidates.stage",
            ),
        ),
        migrations.AddField(
            model_name="stagetransition",
            name="to_stage",
            field=models.ForeignKey(
                blank=True,
                help_text="New column after the move.",
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="transitions_to",
                to="candidates.stage",
            ),
        ),
        migrations.AlterField(
            model_name="application",
            name="candidate",
            field=models.ForeignKey(
                help_text="Candidate user. One application per candidate per job opening.",
                on_delete=django.db.models.deletion.PROTECT,
                related_name="applications",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AlterField(
            model_name="application",
            name="is_active",
            field=models.BooleanField(
                default=True,
                help_text="False when the candidate is in Cancellation or otherwise off the active pipeline.",
            ),
        ),
        migrations.AlterField(
            model_name="application",
            name="is_hired",
            field=models.BooleanField(
                default=False,
                help_text="Set when recruiter marks hired; counts toward openings filled on the job.",
            ),
        ),
        migrations.AlterField(
            model_name="historicalapplication",
            name="is_active",
            field=models.BooleanField(
                default=True,
                help_text="False when the candidate is in Cancellation or otherwise off the active pipeline.",
            ),
        ),
        migrations.AlterField(
            model_name="historicalapplication",
            name="is_hired",
            field=models.BooleanField(
                default=False,
                help_text="Set when recruiter marks hired; counts toward openings filled on the job.",
            ),
        ),
        migrations.AlterField(
            model_name="stage",
            name="kind",
            field=models.CharField(
                choices=[
                    ("screening", "Screening"),
                    ("interview", "Interview Round"),
                    ("offer", "Offer"),
                    ("cancellation", "Cancellation"),
                ],
                default="interview",
                help_text="Interview round column, or terminal Offer / Cancellation.",
                max_length=16,
            ),
        ),
        migrations.AlterField(
            model_name="stage",
            name="name",
            field=models.CharField(
                help_text="Column label: interview step name (e.g. Phone screen) or Offer / Cancellation. Not a candidate name.",
                max_length=255,
            ),
        ),
        migrations.AlterField(
            model_name="stage",
            name="order",
            field=models.PositiveIntegerField(
                default=0,
                help_text="Left-to-right position on the board (0 = first). Interview rounds, then Offer, then Cancellation.",
            ),
        ),
        migrations.AlterField(
            model_name="stagetransition",
            name="reason",
            field=models.TextField(
                blank=True,
                default="",
                help_text="Optional note (recruiter comment or system message).",
            ),
        ),
        migrations.AlterField(
            model_name="stagetransition",
            name="trigger",
            field=models.CharField(
                choices=[
                    ("manual", "Manual"),
                    ("verdict_rejected", "Verdict: Rejected"),
                    ("verdict_recommended", "Verdict: Recommended"),
                    ("job_closed", "Job Closed"),
                ],
                default="manual",
                help_text="Manual recruiter move, verdict auto-move, or job closed.",
                max_length=24,
            ),
        ),
        migrations.AddIndex(
            model_name="stage",
            index=models.Index(fields=["request", "order"], name="candidates__request_6baab0_idx"),
        ),
        migrations.AddIndex(
            model_name="application",
            index=models.Index(fields=["request", "is_active"], name="candidates__request_9cd302_idx"),
        ),
        migrations.AddConstraint(
            model_name="application",
            constraint=models.UniqueConstraint(
                fields=("request", "candidate"),
                name="uniq_application_per_request_candidate",
            ),
        ),
        migrations.AddIndex(
            model_name="stagetransition",
            index=models.Index(fields=["application", "created_at"], name="candidates__applica_e391d0_idx"),
        ),
    ]
