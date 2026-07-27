# DIPO

<p align="center">
  <img src="public/logo-background.png" alt="DIPO logo" width="220" style="border-radius: 20px;" />
</p>

<p align="center">
  <strong>Building trusted financial access for individuals, communities, and institutions.</strong>
</p>

DIPO is a digital financial ecosystem designed to help individuals, savings groups, cooperatives, SACCOs, microfinance institutions, and partner organizations support secure saving, borrowing, payments, and trusted financial identity. The platform is built to make financial services more accessible for people who may not have formal credit histories or collateral, while giving institutions a more reliable way to assess opportunity and risk.

## Visual showcase

<p align="center">
  <img src="public/a-modern-digital-wallet.png" alt="DIPO digital wallet illustration" width="300" />
  <img src="public/a-loan-mark.png" alt="DIPO loan marketplace illustration" width="300" />
  <img src="public/a-rising-trust-score-g.svg" alt="DIPO trust score illustration" width="300" />
</p>

<p align="center">
  These visuals reflect the core DIPO experience: digital wallets, accessible lending, and trust-based financial growth.
</p>

## Overview

DIPO brings together financial behavior, identity verification, and digital onboarding into one experience. Instead of relying only on traditional collateral-based lending, the platform uses a trust-driven approach that helps users gradually build a financial profile through everyday activity such as savings, repayments, transactions, and group contributions.

The platform is designed for a wide range of users, including:

- Individuals building financial credibility
- Village savings groups and community-based financial circles
- Cooperatives and SACCOs
- Banks and microfinance institutions
- Mobile money and payment partners

## Core value proposition

DIPO creates a shared digital identity and trust layer that can support better financial decisions across institutions.

> One registration. One identity. One trusted profile. Many opportunities.

---

## Main platform capabilities

### Financial trust and identity

- Builds a digital trust profile over time
- Supports identity verification and onboarding workflows
- Helps create a more inclusive view of financial reliability
- Encourages responsible saving and repayment behavior

### Savings and group finance

- Supports personal savings goals
- Enables group savings and contribution tracking
- Helps organizations manage member participation and reporting

### Lending and loan workflows

- Offers a loan marketplace experience for users
- Supports loan applications, approvals, and repayment tracking
- Gives institutions a clearer view of borrower activity and readiness

### Digital payments and wallet experience

- Supports wallet-based interactions and payments
- Enables inclusive access for users with different device capabilities
- Provides a simple experience for everyday financial activity

### AI-assisted financial support

- Offers guidance for financial planning and account understanding
- Supports onboarding and user education through a conversational assistant
- Helps users better understand how to improve their financial profile over time

## Who benefits

### Individuals
- Build financial credibility
- Save securely
- Access loans and other services
- Create a long-term financial history

### Community-based groups
- Register members digitally
- Track contributions and activities
- Manage loans and reporting more efficiently

### Financial institutions
- Improve onboarding and service delivery
- Reduce manual effort in customer assessment
- Support more inclusive lending decisions

## Tech stack

- Next.js 16 with the App Router
- React 19 and TypeScript
- Tailwind CSS for styling
- Firebase Authentication, Firestore, and Storage
- Recharts for dashboard visualizations
- Lucide React for icons

---

## Project structure

```text
app/                # Application pages and route layouts
components/         # Reusable UI and layout components
lib/                # Firebase, auth, feature helpers, and utilities
public/             # Static assets and illustrations
```

## Prerequisites

- Node.js 18 or newer
- pnpm (recommended) or npm
- A Firebase project

## Environment setup

Create a .env.local file in the project root with your Firebase configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## Installation

```bash
npm install
```

## Running locally

Start the development server:

```bash
npm run dev
```

Then open http://localhost:3000 in your browser.

## Available scripts

```bash
npm run dev      # start the local development server
npm run build    # create a production build
npm run start    # run the production build locally
npm run lint     # run the linter
```

## Firebase setup

1. Create a Firebase project in the Firebase console.
2. Enable Authentication and choose the sign-in methods required by the app.
3. Create a Firestore database and Storage bucket for app data.
4. Configure your project-specific rules and environment variables.
5. Use the Firebase web config values in your .env.local file.



## Future direction

The platform is intended to grow into a fuller financial experience with stronger onboarding, richer reporting, and broader support for digital financial services across communities and partner institutions.

---

<p align="center">
  <em>Built for inclusive digital finance, trusted growth, and practical access.</em>
</p>

