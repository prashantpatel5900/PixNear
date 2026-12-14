# PixNear

## Local run (Java 17, Maven, Node 20)
Backend (Mac/Linux):
    cd backend
    export JWT_SECRET="apna-32-se-zyada-characters-ka-random-secret"
    export ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD="strong-password"
    mvn spring-boot:run
Windows PowerShell mein: $env:JWT_SECRET="..." (baaki bhi aise hi)

Frontend:
    cd frontend && npm install && npm run dev

Flow: photographer register + profile -> admin approve -> customer book -> photographer accept.

## Public karna
1. MySQL database banayein (Railway, Aiven jaise host).
2. Backend ko backend/Dockerfile se deploy karein (Render, Railway). Env: JWT_SECRET,
   DB_URL=jdbc:mysql://HOST:PORT/DB, DB_USER, DB_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD, FRONTEND_URL.
3. Frontend (folder: frontend, build: npm run build, output: dist) Vercel/Netlify par. Env: VITE_API_URL.

## App
Yahi REST API React Native / Flutter app mein use hogi.

## Abhi baaki
Email OTP, Razorpay, real-time chat, reviews + ranking, portfolio upload, packages,
cancel/expiry, rate limiting.
