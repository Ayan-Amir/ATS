"""HTML email templates for the users app.

Table-based, inline-styled markup so it renders consistently across email
clients (Gmail, Outlook, Apple Mail). Brand palette mirrors the frontend
design-system tokens (``--red``, ``--ink``, ``--line``, ``--surface``).
"""

RED = "#ef233c"
INK = "#1a1a1a"
INK_2 = "#52525b"
INK_3 = "#71717a"
INK_4 = "#a1a1aa"
LINE = "#e4e4e7"
SURFACE = "#f7f7f8"
WHITE = "#ffffff"

# Calm near-black CTA (the brand red is reserved for the small wordmark accent).
BUTTON_BG = INK
BUTTON_BORDER = "#000000"

FONT_STACK = (
    "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
)

INVITE_EXPIRY_LABEL = "24 hours"


def render_staff_invitation_email(activation_url: str) -> str:
    """Return the HTML body for the staff activation email."""
    preheader = f"Activate your Cogent ATS account — this link expires in {INVITE_EXPIRY_LABEL}."
    return f"""\
<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <title>Activate your Cogent ATS account</title>
</head>
<body style="margin:0;padding:0;background-color:{SURFACE};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">{preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:{SURFACE};">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table role="presentation" width="520" cellpadding="0" cellspacing="0" border="0" style="width:520px;max-width:100%;background-color:{WHITE};border:1px solid {LINE};border-radius:14px;overflow:hidden;">
          <tr>
            <td style="padding:32px 36px 0 36px;font-family:{FONT_STACK};">
              <p style="margin:0 0 4px 0;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;font-weight:600;color:{INK_3};">Staff Portal</p>
              <p style="margin:0;font-size:20px;font-weight:700;color:{INK};">Cogent <span style="color:{RED};">ATS</span></p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 36px 0 36px;font-family:{FONT_STACK};">
              <h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.25;font-weight:700;color:{INK};">Activate your account</h1>
              <p style="margin:0;font-size:15px;line-height:1.6;color:{INK_2};">
                You've been invited to the Cogent ATS staff portal. Activate your account below, then
                sign in with your Google account to get started.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 36px 4px 36px;font-family:{FONT_STACK};">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" bgcolor="{BUTTON_BG}" style="border-radius:10px;">
                    <a href="{activation_url}" target="_blank"
                       style="display:block;width:100%;padding:14px 0;font-family:{FONT_STACK};font-size:15px;font-weight:600;color:{WHITE};text-align:center;text-decoration:none;border-radius:10px;background-color:{BUTTON_BG};border:1px solid {BUTTON_BORDER};box-sizing:border-box;">
                      Activate account
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 36px 0 36px;font-family:{FONT_STACK};">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:{SURFACE};border:1px solid {LINE};border-radius:10px;">
                <tr>
                  <td style="padding:12px 14px;font-family:{FONT_STACK};font-size:13px;line-height:1.5;color:{INK_2};">
                    ⏱ This activation link expires in <strong style="color:{INK};">{INVITE_EXPIRY_LABEL}</strong>.
                    If it lapses, ask an administrator to resend your invitation.
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 36px 0 36px;">
              <div style="height:1px;background-color:{LINE};line-height:1px;font-size:0;">&nbsp;</div>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 36px 30px 36px;font-family:{FONT_STACK};">
              <p style="margin:0;font-size:12px;line-height:1.6;color:{INK_4};">
                You're receiving this because your email was invited to the Cogent ATS staff portal.
                If you weren't expecting this invitation, you can safely ignore this email.
              </p>
            </td>
          </tr>
        </table>
        <table role="presentation" width="520" cellpadding="0" cellspacing="0" border="0" style="width:520px;max-width:100%;">
          <tr>
            <td align="center" style="padding:18px 16px 0 16px;font-family:{FONT_STACK};">
              <p style="margin:0;font-size:11px;color:{INK_4};">© Cogent Labs · Applicant Tracking System</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""
