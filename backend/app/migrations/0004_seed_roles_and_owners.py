from django.db import migrations

ROLES = [
    ("ADMIN", "Admin", 4),
    ("MANAGER", "Manager", 3),
    ("AGENT", "Agent", 2),
    ("USER", "User", 1),
]


def seed(apps, schema_editor):
    Role = apps.get_model("app", "Role")
    Organisation = apps.get_model("app", "Organisation")
    OrgUser = apps.get_model("app", "OrgUser")

    for slug, name, level in ROLES:
        role, created = Role.objects.get_or_create(slug=slug, defaults={"name": name, "level": level})
        if not created and role.level != level:
            role.level = level
            role.save(update_fields=["level"])

    for org in Organisation.objects.filter(owner__isnull=True):
        first_admin = OrgUser.objects.filter(org=org, role__slug="ADMIN").order_by("id").first()
        if first_admin:
            org.owner_id = first_admin.user_id
            org.save(update_fields=["owner"])


class Migration(migrations.Migration):
    dependencies = [
        ("app", "0003_tenancy_rbac_invitations_notifications_audit"),
    ]

    operations = [migrations.RunPython(seed, migrations.RunPython.noop)]
