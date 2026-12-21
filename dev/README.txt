Alat uji lokal tanpa server asli (tidak ikut produksi).
1. dev\jalankan.bat           -> API tiruan :3000 + web :5173
2. buka http://localhost:5173/pages/auth/login.html (email/sandi bebas)
3. python dev\uji-screenshot.py  -> screenshot + cek error JS di dev\hasil
Yang tidak ditiru: panggilan LiveKit, lampiran/S3, OTP email, login Google.
