# Sign-in email setup (Gmail SMTP + Supabase)

Use **hearinghopenotifications@gmail.com** to send magic-link emails to allowed users. Follow this checklist if sign-in emails are not arriving or you see "Error sending magic link email".

## 1. Gmail account (sender: hearinghopenotifications@gmail.com)

- [ ] **2-Step Verification is ON**  
  Go to [Google Account → Security](https://myaccount.google.com/security) and turn on 2-Step Verification.

- [ ] **App Password (not your normal password)**  
  - Go to [Google Account → App passwords](https://myaccount.google.com/apppasswords).  
  - Create an app password for "Mail" (or "Other" → name it "Supabase").  
  - Use this **16-character password** in Supabase SMTP; do **not** use your regular Gmail password.

## 2. Supabase → Authentication → SMTP Settings

- [ ] **Enable custom SMTP** – ON (you have this).
- [ ] **Sender email:** `hearinghopenotifications@gmail.com`
- [ ] **Sender name:** e.g. `Hearing Hope`
- [ ] **Host:** `smtp.gmail.com`
- [ ] **Port:** `587` (TLS) or `465` (SSL). Prefer 587.
- [ ] **Username:** `hearinghopenotifications@gmail.com` (same as sender).
- [ ] **Password:** the **App Password** from step 1 (not your Gmail login password).

Save and wait a minute, then try "Send sign-in link" again.

## 3. Supabase → Authentication → URL Configuration

- [ ] **Site URL:** `http://localhost:3000` (for local) or your production URL, e.g. `https://your-app.vercel.app`.
- [ ] **Redirect URLs** must include where your app handles the link:
  - `http://localhost:3000/login/callback`
  - If you deploy: `https://your-domain.com/login/callback`

Add both if you use local and production.

## 4. This app (.env.local)

- [ ] **APP_ALLOWED_EMAILS** – Comma-separated list of emails that can sign in (recipients), e.g.  
  `APP_ALLOWED_EMAILS=hearinghope@gmail.com,other@example.com`
- [ ] **NEXT_PUBLIC_APP_URL** – Same as Site URL above, e.g. `http://localhost:3000` for local.

## If it still fails

- Check **Supabase Dashboard → Logs → Auth**: look for errors when you click "Send sign-in link". The log often shows the real SMTP error (e.g. invalid credentials).
- Confirm the **recipient** address is in `APP_ALLOWED_EMAILS` and that you’re checking that inbox (and spam).
