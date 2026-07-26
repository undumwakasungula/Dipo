# DIPO MVP Setup Guide

## Overview

DIPO is a complete digital financial platform built with Next.js 16, React 19, Firebase, and Tailwind CSS. This MVP includes customer dashboards, wallet management, KYC verification, AI trust scoring, loan products, savings goals, and an AI financial assistant.

## Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Firebase account
- A Malawi phone number simulator for testing (optional)

## Installation

1. **Install dependencies:**
```bash
pnpm install
```

2. **Set up environment variables:**

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## Firebase Setup

### 1. Create a Firebase Project

- Go to [Firebase Console](https://console.firebase.google.com/)
- Click "Create Project" and enter a project name
- Enable Google Analytics (optional)
- Create the project

### 2. Enable Authentication

- In Firebase Console, go to Authentication → Sign-in method
- Enable Email/Password authentication

### 3. Set Up Firestore Database

- Go to Firestore Database
- Click "Create Database"
- Choose "Start in production mode"
- Select your preferred region (e.g., Africa)

### 4. Create Collections

Create the following Firestore collections (leave empty, they'll be populated by the app):

```
- users (user profiles and KYC status)
- wallets (wallet balances and transaction tracking)
- transactions (wallet transactions)
- kyc (KYC documents and verification status)
- trust_scores (AI trust scores and factors)
- loans (loan applications and history)
- loan_products (available loan offerings)
- savings_goals (user savings goals)
- savings_groups (community savings groups)
- chat_messages (AI assistant chat history)
```

### 5. Set Up Firebase Storage

- Go to Storage
- Click "Get Started"
- Keep default security rules for now
- Create a bucket

### 6. Get Your Firebase Credentials

- Go to Project Settings (gear icon)
- Find your credentials in the "Your apps" section
- Copy the config values to your `.env.local` file

## Running the Application

### Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
pnpm build
pnpm start
```

## Features Overview

### Authentication
- Email/password signup and login
- Role-based access control (customer, loan officer, admin)
- Protected dashboard routes

### Customer Dashboard
- Wallet balance and transaction history
- KYC verification status
- AI Trust Score with detailed breakdown
- Quick links to main features

### Wallet System
- View balance
- Send money to other users
- Transaction history with status tracking
- Support for multiple currencies (MWK)

### KYC Verification
- Multi-document upload (ID, proof of address, selfie)
- Document storage in Firebase Storage
- Verification status tracking
- Support for national ID, passport, and driver license

### AI Trust Score Engine
- Calculates score based on:
  - Savings history (0-300 points)
  - Repayment history (0-300 points)
  - Account age (0-200 points)
  - Transaction volume (0-200 points)
- Tier system: Bronze, Silver, Gold, Platinum
- Automatic score calculation and updates

### Loan Management
- Browse available loan products
- Apply for loans (amount validation)
- Loan status tracking (applied, approved, active, completed)
- Interest rate and repayment period calculation
- Loan application history

### Savings Features
- Create personal savings goals
- Track progress toward goals
- Create community savings groups
- Group member management
- Monthly savings targets and tracking

### AI Financial Assistant
- Keyword-based financial advice
- Topics: savings, loans, budgeting, trust score, KYC, investing, emergency funds, debt
- Chat history tracking
- Conversational interface

## Project Structure

```
app/
├── auth/
│   ├── login/
│   ├── signup/
│   └── layout.tsx
├── dashboard/
│   ├── page.tsx (main dashboard)
│   ├── wallet/
│   ├── kyc/
│   ├── trust-score/
│   ├── loans/
│   ├── savings/
│   ├── assistant/
│   └── layout.tsx
├── layout.tsx
├── page.tsx (landing page)
└── globals.css
components/
├── navigation.tsx
lib/
├── firebase.ts (Firebase config)
├── auth-context.tsx (Auth context provider)
└── trust-score.ts (Trust score engine)
```

## Testing the MVP

### User Workflows

**1. New User Registration**
- Go to `/auth/signup`
- Create account with email and password
- Select account type (Customer/Loan Officer/Admin)
- Should be redirected to dashboard

**2. Complete KYC**
- Go to Dashboard → KYC
- Upload ID, proof of address, and selfie
- Submit for verification

**3. View Trust Score**
- Go to Dashboard → Trust Score
- See detailed breakdown of score factors
- Recalculate to update score

**4. Apply for Loan**
- Go to Dashboard → Loans
- Browse available products
- Click "Apply Now"
- Enter loan amount and submit

**5. Create Savings Goal**
- Go to Dashboard → Savings
- Click "Create Savings Goal"
- Set goal amount and due date
- Track progress

**6. Chat with AI Assistant**
- Go to Dashboard → AI Assistant
- Ask about savings, loans, budgeting, etc.
- Receive personalized financial advice

## Customization

### Add Loan Products

Add documents to the `loan_products` collection:

```json
{
  "name": "Micro Loan",
  "description": "Small quick loans",
  "minAmount": 10000,
  "maxAmount": 100000,
  "interestRate": 15,
  "repaymentPeriod": 12,
  "requirements": [
    "KYC verified",
    "Active account"
  ],
  "minTrustScore": 200
}
```

### Customize Colors

Edit `/app/globals.css` to change the DIPO color theme:

```css
:root {
  --dipo-primary: #0066cc;
  --dipo-secondary: #059669;
  --dipo-accent: #06b6d4;
}
```

### Add More Financial Advice

Edit `/app/dashboard/assistant/page.tsx` and add keywords to the `FINANCIAL_ADVICE` object.

## Security Notes

- This is an MVP - add additional security measures for production:
  - Enable Firebase RLS (Rules Language Security)
  - Add rate limiting for API calls
  - Implement proper error handling
  - Add input validation and sanitization
  - Enable HTTPS and secure headers
  - Add monitoring and logging

## Troubleshooting

**Firebase connection errors:**
- Verify `.env.local` has correct credentials
- Check Firebase Security Rules allow read/write
- Ensure Firestore database is created

**Authentication issues:**
- Clear browser localStorage
- Verify email/password in Firebase Auth
- Check browser console for errors

**File upload issues:**
- Verify Firebase Storage bucket exists
- Check Storage Security Rules
- Verify file size is under 10MB

## Deployment

### Deploy to Vercel

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

Then:
1. Go to [Vercel Dashboard](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Add environment variables
5. Deploy

## Support & Further Development

Phase 2 features (deferred):
- SMS/Push notifications
- USSD support
- Airtel Money & TNM Mpamba integration
- Multi-language support (English/Chichewa)
- Offline sync
- Fraud detection
- Credit bureau integration
- National ID API verification

## License

This project is provided as-is for educational and commercial use.
