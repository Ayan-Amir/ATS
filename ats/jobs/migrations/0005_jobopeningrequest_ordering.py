# Generated manually — run migrate after pull
# Stable, most-recent-first ordering so paginated request lists are consistent.

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('jobs', '0004_job_opening_request_assessment'),
    ]

    operations = [
        migrations.AlterModelOptions(
            name='jobopeningrequest',
            options={'get_latest_by': 'modified', 'ordering': ['-created']},
        ),
    ]
