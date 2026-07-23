# Generated manually — run migrate after pull

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('jobs', '0003_help_text_on_fields'),
    ]

    operations = [
        migrations.AddField(
            model_name='jobopeningrequest',
            name='assessment_enabled',
            field=models.BooleanField(
                default=False,
                help_text='Whether candidates complete an optional take-home or online assessment.',
            ),
        ),
        migrations.AddField(
            model_name='jobopeningrequest',
            name='assessment_description',
            field=models.TextField(blank=True, default='', help_text='What the assessment evaluates.'),
        ),
        migrations.AddField(
            model_name='jobopeningrequest',
            name='assessment_url',
            field=models.URLField(
                blank=True,
                default='',
                help_text='External assessment link for candidates.',
                max_length=500,
            ),
        ),
        migrations.AddField(
            model_name='jobopeningrequest',
            name='assessment_instructions',
            field=models.TextField(blank=True, default='', help_text='Completion instructions shown to candidates.'),
        ),
        migrations.AddField(
            model_name='historicaljobopeningrequest',
            name='assessment_enabled',
            field=models.BooleanField(
                default=False,
                help_text='Whether candidates complete an optional take-home or online assessment.',
            ),
        ),
        migrations.AddField(
            model_name='historicaljobopeningrequest',
            name='assessment_description',
            field=models.TextField(blank=True, default='', help_text='What the assessment evaluates.'),
        ),
        migrations.AddField(
            model_name='historicaljobopeningrequest',
            name='assessment_url',
            field=models.URLField(
                blank=True,
                default='',
                help_text='External assessment link for candidates.',
                max_length=500,
            ),
        ),
        migrations.AddField(
            model_name='historicaljobopeningrequest',
            name='assessment_instructions',
            field=models.TextField(blank=True, default='', help_text='Completion instructions shown to candidates.'),
        ),
    ]
