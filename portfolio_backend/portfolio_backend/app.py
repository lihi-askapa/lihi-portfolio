from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import logging
import os
import pathlib
import re
import requests

# --- טעינת משתני סביבה מתוך .env (לפיתוח מקומי בלבד; ב-Render מגדירים Environment Variables) ---
BASE_DIR = pathlib.Path(__file__).resolve().parent
ENV_PATH = BASE_DIR / ".env"
load_dotenv(ENV_PATH)

# שליחת המיילים דרך Resend (HTTP API).
# בלי דומיין משלי, Resend שולח מהכתובת onboarding@resend.dev, שהיא מאומתת (SPF/DKIM),
# ולכן המייל מגיע לתיבה הראשית ולא לספאם. EMAIL_TO חייב להיות המייל של חשבון ה-Resend.
RESEND_API_KEY = os.getenv("RESEND_API_KEY")
RESEND_URL = "https://api.resend.com/emails"
EMAIL_FROM = os.getenv("EMAIL_FROM", "Portfolio Contact <onboarding@resend.dev>")
EMAIL_TO = os.getenv("EMAIL_TO")

# רק האתר שלי (ו-localhost לפיתוח) יכולים לשלוח בקשות ל-API
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "https://lihi-portfolio-site.onrender.com,http://localhost:5500,http://127.0.0.1:5500",
    ).split(",")
    if origin.strip()
]

MAX_NAME_LEN = 100
MAX_EMAIL_LEN = 254
MAX_MESSAGE_LEN = 5000
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("portfolio-backend")

# לא מדפיסים כתובות מייל או מפתחות - רק אם ההגדרות קיימות
log.info(
    "Config loaded: resend_key=%s email_to=%s",
    bool(RESEND_API_KEY), bool(EMAIL_TO),
)

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024  # 16KB, מספיק לטופס יצירת קשר
CORS(app, origins=ALLOWED_ORIGINS, methods=["POST"])


def clean_single_line(value):
    """מסיר ירידות שורה כדי שאי אפשר יהיה להזריק כותרות לנושא המייל."""
    return re.sub(r"[\r\n]+", " ", value).strip()


def validate(data):
    if not isinstance(data, dict):
        return None, "Invalid request."

    name = data.get("name")
    email = data.get("email")
    message = data.get("message")

    if not all(isinstance(v, str) for v in (name, email, message)):
        return None, "Name, email and message are required."

    name = clean_single_line(name)
    email = clean_single_line(email)
    message = message.strip()

    if not name or not email or not message:
        return None, "Name, email and message are required."
    if len(name) > MAX_NAME_LEN or len(email) > MAX_EMAIL_LEN or len(message) > MAX_MESSAGE_LEN:
        return None, "One of the fields is too long."
    if not EMAIL_RE.match(email):
        return None, "Please enter a valid email address."

    return {"name": name, "email": email, "message": message}, None


@app.route("/contact", methods=["POST"])
def contact():
    data, error = validate(request.get_json(silent=True))
    if error:
        return jsonify({"status": "error", "message": error}), 400

    # רושמים רק שהתקבלה הודעה, בלי שם, מייל או תוכן
    log.info("Contact form received (message length: %d)", len(data["message"]))

    status = send_contact_email(data["name"], data["email"], data["message"])

    if status is None:
        return jsonify({"status": "error", "message": "Failed to send email"}), 500

    return jsonify({
        "status": "ok",
        "message": "Thanks, your message was received!",
    }), 200


def send_contact_email(name, email, message):
    if not RESEND_API_KEY or not EMAIL_TO:
        log.error("Email not sent: RESEND_API_KEY or EMAIL_TO is not set")
        return None

    content = f"""New message from your portfolio contact form

Name: {name}
Email: {email}

Message:
{message}

(Reply to this email to answer {name} directly.)
"""

    payload = {
        "from": EMAIL_FROM,
        "to": [EMAIL_TO],
        "subject": f"Portfolio contact: {name}",
        "text": content,
        # לחיצה על Reply עונה ישירות לשולח
        "reply_to": email,
    }

    try:
        response = requests.post(
            RESEND_URL,
            json=payload,
            headers={"Authorization": f"Bearer {RESEND_API_KEY}"},
            timeout=15,
        )
    except requests.RequestException as e:
        # רק סוג השגיאה, בלי פרטי ההודעה
        log.error("Error sending email: %s", type(e).__name__)
        return None

    if response.status_code >= 300:
        # קוד השגיאה של Resend ושם השגיאה (למשל validation_error) - בלי תוכן ההודעה
        try:
            error_name = response.json().get("name", "unknown")
        except ValueError:
            error_name = "unknown"
        log.error("Resend rejected the email: status=%s error=%s", response.status_code, error_name)
        return None

    log.info("Email sent via Resend: status=%s", response.status_code)
    return response.status_code


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG") == "1"
    app.run(host="127.0.0.1", port=port, debug=debug)
