from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('jobs', '0006_alter_jobopeningrequest_options'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='jobopeningrequest',
            name='keep_kaam_job_card_id',
        ),
        migrations.AddField(
            model_name='jobopeningrequest',
            name='title',
            field=models.CharField(default='', help_text='Job title.', max_length=255),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='jobopeningrequest',
            name='description',
            field=models.TextField(blank=True, default='', help_text='Job description.'),
        ),
        migrations.RemoveField(
            model_name='historicaljobopeningrequest',
            name='keep_kaam_job_card_id',
        ),
        migrations.AddField(
            model_name='historicaljobopeningrequest',
            name='title',
            field=models.CharField(default='', help_text='Job title.', max_length=255),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='historicaljobopeningrequest',
            name='description',
            field=models.TextField(blank=True, default='', help_text='Job description.'),
        ),
        migrations.RemoveField(
            model_name='jobcardsnapshot',
            name='keep_kaam_job_card_id',
        ),
        migrations.RemoveField(
            model_name='jobcardsnapshot',
            name='version',
        ),
        migrations.AlterField(
            model_name='jobcardsnapshot',
            name='title',
            field=models.CharField(help_text='Job title at capture time (audit only).', max_length=255),
        ),
        migrations.AlterField(
            model_name='jobcardsnapshot',
            name='description',
            field=models.TextField(blank=True, default='', help_text='Job description at capture time (audit only).'),
        ),
    ]
