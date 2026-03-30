import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv

load_dotenv()

def send_otp_email(email: str, username: str, otp_code: str):
    """
    Sends an OTP email using Gmail SMTP.
    Falls back to console print if sending fails.
    """
    smtp_server = "smtp.gmail.com"
    smtp_port = 587
    smtp_user = os.getenv("SMTP_USER")
    smtp_pass = os.getenv("SMTP_PASS")

    if not smtp_user or not smtp_pass or "your-email" in smtp_user:
        print(f"\n[FALLBACK] SMTP not configured. OTP for {username} is: {otp_code}\n")
        return False

    try:
        msg = MIMEMultipart()
        msg['From'] = smtp_user
        msg['To'] = email
        msg['Subject'] = "HealthSync OTP Verification"

        body = f"Hello {username},\n\nYour HealthSync verification code is: {otp_code}\n\nThis code will expire in 60 seconds."
        msg.attach(MIMEText(body, 'plain'))

        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)
        server.quit()
        
        print(f"[SUCCESS] OTP sent to {email}")
        return True
    except Exception as e:
        print(f"\n[ERROR] Failed to send email: {e}")
        print(f"[FALLBACK] OTP for {username} is: {otp_code}\n")
        return False
