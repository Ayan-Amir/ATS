# Manually written: drop the legacy cover_image FileField and rename the
# backfilled cover_image_asset FK into its place.

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0012_image'),
        ('jobs', '0014_backfill_cover_image_to_core_images'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='historicaljobopeningrequest',
            name='cover_image',
        ),
        migrations.RemoveField(
            model_name='jobopeningrequest',
            name='cover_image',
        ),
        migrations.RenameField(
            model_name='historicaljobopeningrequest',
            old_name='cover_image_asset',
            new_name='cover_image',
        ),
        migrations.RenameField(
            model_name='jobopeningrequest',
            old_name='cover_image_asset',
            new_name='cover_image',
        ),
    ]
