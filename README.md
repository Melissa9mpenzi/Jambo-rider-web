# Jambo Rider Web Application

Vue 3 + Vite web application for Jambo riders to manage their accounts, upload KYC documents, and track earnings.

## Features

- User registration with email verification
- Login and authentication
- Email verification flow
- KYC document management (coming soon)
- Earnings dashboard (coming soon)
- Profile management (coming soon)

## Development

### Install dependencies
```bash
npm install
```

### Start development server
```bash
npm run dev
```

The app will be available at `http://localhost:5175`

### Build for production
```bash
npm run build
```

## Configuration

Create a `.env` file with:
```
VITE_API_URL=http://localhost:8000
VITE_FRONTEND_URL=http://localhost:5175
```

## Project Structure

```
src/
├── pages/
│   ├── auth/
│   │   ├── Login.vue
│   │   ├── Register.vue
│   │   └── VerifyEmail.vue
│   ├── Dashboard.vue
│   ├── Profile.vue
│   ├── Documents.vue
│   ├── Earnings.vue
│   └── Settings.vue
├── router/
│   └── index.js          # Route definitions
├── stores/
│   └── auth.js           # Authentication state management
├── utils/
│   └── api.js            # API client with axios
├── App.vue
└── main.js
```

## API Integration

The app connects to the Django API at `http://localhost:8000`:
- Registration: `POST /riders/self-register/`
- Email Verification: `GET /users/auth/verify-email/?uid=...&token=...`
- Login: `POST /users/auth/login/`

## Email Verification Flow

1. User registers on `/register`
2. Verification email sent with link: `/verify-email?token=...&uid=...`
3. User clicks link, email is verified
4. User redirected to login to authenticate
5. Dashboard accessible after login
