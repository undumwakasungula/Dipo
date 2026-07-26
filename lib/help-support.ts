export interface FAQ {
  id: string;
  category: string;
  question: string;
  answer: string;
  views: number;
  helpful: number;
}

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  description: string;
  category: 'account' | 'wallet' | 'loans' | 'kyc' | 'technical' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  attachments?: string[];
  createdAt: Date;
  updatedAt: Date;
  response?: string;
  respondedBy?: string;
}

export const FAQS: FAQ[] = [
  // Account & Authentication
  {
    id: 'faq-001',
    category: 'Account & Authentication',
    question: 'How do I create a DIPO account?',
    answer: 'Visit the signup page and provide your email, password, phone number, and personal details. Complete KYC verification with a valid ID to unlock full platform features.',
    views: 234,
    helpful: 45,
  },
  {
    id: 'faq-002',
    category: 'Account & Authentication',
    question: 'What login methods are available?',
    answer: 'You can login using: (1) Email + Password, (2) Phone + PIN, or (3) BioPay biometric authentication. Choose the method most convenient for you.',
    views: 189,
    helpful: 38,
  },
  {
    id: 'faq-003',
    category: 'Account & Authentication',
    question: 'How do I reset my password?',
    answer: 'Click "Forgot Password" on the login page, enter your email, and follow the reset link sent to your inbox. You can also set a PIN for faster phone-based login.',
    views: 412,
    helpful: 92,
  },

  // Wallet & Transactions
  {
    id: 'faq-004',
    category: 'Wallet & Transactions',
    question: 'How do I check my wallet balance?',
    answer: 'Go to Dashboard > Wallet to view your current balance, transaction history, and monthly spending summary. The balance updates in real-time.',
    views: 567,
    helpful: 128,
  },
  {
    id: 'faq-005',
    category: 'Wallet & Transactions',
    question: 'What are transaction fees?',
    answer: 'DIPO charges a small fee on transfers: 0.5% on amounts up to 100K (min 100 MWK), 0.3% on amounts 100K-1M (min 300 MWK), 0.2% on amounts over 1M (min 1000 MWK).',
    views: 334,
    helpful: 67,
  },
  {
    id: 'faq-006',
    category: 'Wallet & Transactions',
    question: 'Why is my transaction showing "pending"?',
    answer: 'Transactions take 2-5 seconds to process. If a transaction stays pending longer, it may have failed. Contact support if needed.',
    views: 298,
    helpful: 55,
  },

  // Loans
  {
    id: 'faq-007',
    category: 'Loans',
    question: 'How do I apply for a loan?',
    answer: 'Go to Dashboard > Loans, select a product, choose your amount and repayment period, provide any required information, and submit. Your application will be reviewed within 24-48 hours.',
    views: 445,
    helpful: 89,
  },
  {
    id: 'faq-008',
    category: 'Loans',
    question: 'What is the Trust Score and how does it affect my loan?',
    answer: 'The Trust Score (0-1000) measures your financial credibility based on savings history, repayment behavior, KYC status, and activity. Higher scores unlock larger loan amounts and better interest rates.',
    views: 523,
    helpful: 112,
  },
  {
    id: 'faq-009',
    category: 'Loans',
    question: 'How do I make loan repayments?',
    answer: 'Go to Dashboard > Repayment to view your payment schedule. You can pay manually or set up auto-repayment. Each on-time payment improves your Trust Score.',
    views: 389,
    helpful: 74,
  },

  // KYC & Verification
  {
    id: 'faq-010',
    category: 'KYC & Verification',
    question: 'Why do I need to complete KYC?',
    answer: 'KYC (Know Your Customer) verification is a regulatory requirement that protects you and the platform. It requires valid ID and proof of address. Verified customers get higher borrowing limits.',
    views: 267,
    helpful: 52,
  },
  {
    id: 'faq-011',
    category: 'KYC & Verification',
    question: 'What documents do I need for KYC?',
    answer: 'Provide: (1) Valid ID (National ID, Passport, Driver License), (2) Proof of Address (utility bill or lease), (3) Selfie with your ID. All documents must be clear and current.',
    views: 478,
    helpful: 105,
  },
  {
    id: 'faq-012',
    category: 'KYC & Verification',
    question: 'How long does KYC verification take?',
    answer: 'KYC verification typically takes 1-3 business days. You will receive an email notification once your documents are reviewed and approved.',
    views: 356,
    helpful: 68,
  },

  // Savings & Goals
  {
    id: 'faq-013',
    category: 'Savings & Goals',
    question: 'How do I create a savings goal?',
    answer: 'Go to Dashboard > Savings > Goals, enter your goal name, target amount, and deadline. Track your progress and get reminders to help you stay on track.',
    views: 212,
    helpful: 42,
  },
  {
    id: 'faq-014',
    category: 'Savings & Goals',
    question: 'What are savings groups?',
    answer: 'Savings groups (also called savings circles or village banks) let you save collectively with others. Members contribute regularly, share dividends, and can borrow from the pool.',
    views: 289,
    helpful: 58,
  },

  // Technical & Security
  {
    id: 'faq-015',
    category: 'Technical & Security',
    question: 'Is my data secure on DIPO?',
    answer: 'Yes. DIPO uses bank-level encryption, secure authentication, and strict data protection. All transactions are audited and monitored for fraud.',
    views: 401,
    helpful: 88,
  },
  {
    id: 'faq-016',
    category: 'Technical & Security',
    question: 'What should I do if my account is compromised?',
    answer: 'Change your password immediately, enable BioPay authentication, and contact support. We can review suspicious activity and secure your account.',
    views: 178,
    helpful: 39,
  },
];

export const SUPPORT_CATEGORIES = [
  { value: 'account', label: 'Account & Authentication' },
  { value: 'wallet', label: 'Wallet & Transactions' },
  { value: 'loans', label: 'Loans & Borrowing' },
  { value: 'kyc', label: 'KYC & Verification' },
  { value: 'technical', label: 'Technical Issues' },
  { value: 'other', label: 'Other' },
];

export const PRIORITY_LEVELS = [
  { value: 'low', label: 'Low - General inquiry' },
  { value: 'medium', label: 'Medium - Needs attention' },
  { value: 'high', label: 'High - Urgent issue' },
  { value: 'urgent', label: 'Urgent - Critical issue' },
];
