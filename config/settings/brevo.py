from decouple import config

EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
EMAIL_HOST = "smtp-relay.brevo.com"
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = config("BREVO_SMTP_LOGIN")
EMAIL_HOST_PASSWORD = config("BREVO_API_KEY")
