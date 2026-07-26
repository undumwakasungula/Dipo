// Enhanced AI Financial Assistant Knowledge Base

export interface AssistantResponse {
  message: string;
  suggestions?: string[];
  action?: string;
  category: string;
}

export const financialKnowledgeBase: { [key: string]: AssistantResponse[] } = {
  savings: [
    {
      message: "Great question about savings! Here's what I recommend: Start by setting up automatic transfers from your salary to a dedicated savings account. Even MWK 5,000 weekly adds up to MWK 260,000 annually.",
      suggestions: ["Set savings goals", "Create automatic transfers", "Track progress"],
      category: "savings",
    },
    {
      message: "The 50/30/20 rule is excellent: 50% for needs, 30% for wants, 20% for savings. Let me help you set up savings goals aligned with this approach.",
      suggestions: ["Create savings plan", "View savings groups", "Join savings circle"],
      category: "savings",
    },
    {
      message: "Savings groups are powerful for community savings. You save together weekly/monthly, and each member gets a lump sum in rotation. Would you like to join or create a group?",
      suggestions: ["Browse groups", "Create group", "Invite members"],
      category: "savings",
    },
  ],
  loans: [
    {
      message: "Based on your trust score, you're eligible for loans up to MWK 500,000 at 12% annual interest. Ready to apply?",
      suggestions: ["View loan products", "Apply for loan", "Calculate payments"],
      category: "loans",
    },
    {
      message: "Repaying loans on time directly increases your trust score. Each successful payment improves your creditworthiness and unlocks higher loan amounts.",
      suggestions: ["View schedule", "Make payment", "Track progress"],
      category: "loans",
    },
    {
      message: "Loan guarantors reduce your interest rate by up to 2%! A guarantor is someone who promises to pay if you default. It's a win-win.",
      suggestions: ["Find guarantor", "View guarantor info", "Send invitation"],
      category: "loans",
    },
  ],
  budgeting: [
    {
      message: "Smart budgeting starts with tracking. Log every expense for 2 weeks and you'll see patterns. I can help categorize them.",
      suggestions: ["Add expense", "View analytics", "Set budget limits"],
      category: "budgeting",
    },
    {
      message: "Set monthly budgets for each category: Housing (30%), Food (20%), Transport (10%), Entertainment (10%), Savings (20%), Others (10%).",
      suggestions: ["Create budget", "Set limits", "View template"],
      category: "budgeting",
    },
  ],
  trustscore: [
    {
      message: "Your trust score is calculated from 4 factors: savings history (300pts), repayment history (300pts), account age (200pts), transaction volume (200pts). You're at 550/1000 - Silver tier!",
      suggestions: ["View details", "Improve score", "View limit increase"],
      category: "trustscore",
    },
    {
      message: "To improve your trust score: 1) Save regularly (even small amounts), 2) Pay loans on time, 3) Keep account active. Each action increases your score.",
      suggestions: ["Start savings plan", "View loans", "Set reminders"],
      category: "trustscore",
    },
  ],
  kyc: [
    {
      message: "KYC (Know Your Customer) verification confirms your identity. Once verified, you unlock higher loan limits and better rates. Upload your National ID to start.",
      suggestions: ["Upload documents", "Check status", "View requirements"],
      category: "kyc",
    },
  ],
  investing: [
    {
      message: "Consider diversifying: 40% savings, 30% SACCO membership, 20% government bonds (when available), 10% small business investment. Start small!",
      suggestions: ["Join SACCO", "View options", "Learn more"],
      category: "investing",
    },
  ],
  emergency: [
    {
      message: "Build an emergency fund of 3-6 months expenses. Start with MWK 50,000 and grow gradually. This prevents crisis loans.",
      suggestions: ["Create emergency goal", "Calculate amount", "Set timeline"],
      category: "emergency",
    },
  ],
  debt: [
    {
      message: "Debt management tip: Pay off high-interest loans first while maintaining minimum payments on others. This saves the most money.",
      suggestions: ["View loans", "Plan repayment", "Calculate savings"],
      category: "debt",
    },
  ],
};

// Get personalized response based on user data
export function getPersonalizedAssistantResponse(
  userQuery: string,
  userData?: {
    trustScore?: number;
    walletBalance?: number;
    activeLoans?: number;
    savingsGoals?: number;
  }
): AssistantResponse {
  const query = userQuery.toLowerCase();

  // Find matching responses
  let matchedResponses: AssistantResponse[] = [];

  if (query.includes('sav')) {
    matchedResponses = financialKnowledgeBase.savings;
  } else if (query.includes('loan')) {
    matchedResponses = financialKnowledgeBase.loans;
  } else if (query.includes('budget')) {
    matchedResponses = financialKnowledgeBase.budgeting;
  } else if (query.includes('trust') || query.includes('score')) {
    matchedResponses = financialKnowledgeBase.trustscore;
  } else if (query.includes('kyc') || query.includes('verify') || query.includes('identity')) {
    matchedResponses = financialKnowledgeBase.kyc;
  } else if (query.includes('invest')) {
    matchedResponses = financialKnowledgeBase.investing;
  } else if (query.includes('emerg')) {
    matchedResponses = financialKnowledgeBase.emergency;
  } else if (query.includes('debt')) {
    matchedResponses = financialKnowledgeBase.debt;
  }

  // If no match, provide general guidance
  if (matchedResponses.length === 0) {
    return {
      message: "I can help you with: savings, loans, budgeting, trust scores, KYC, investing, emergency funds, and debt management. What would you like to know?",
      suggestions: ["Savings tips", "Loan info", "Budget help", "Trust score", "KYC status"],
      category: "general",
    };
  }

  // Select random response from matches
  const response = matchedResponses[Math.floor(Math.random() * matchedResponses.length)];

  // Personalize if user data available
  if (userData) {
    if (response.category === 'trustscore' && userData.trustScore) {
      const tier = userData.trustScore >= 750 ? 'Platinum' : userData.trustScore >= 550 ? 'Gold' : userData.trustScore >= 350 ? 'Silver' : 'Bronze';
      response.message = response.message.replace('550/1000 - Silver tier', `${userData.trustScore}/1000 - ${tier} tier`);
    }

    if (userData.activeLoans && userData.activeLoans === 0) {
      response.message += " You have no active loans currently.";
    }
  }

  return response;
}

// Loan calculator helper
export function calculateLoanPayments(
  amount: number,
  rate: number,
  months: number
): { monthlyPayment: number; totalPayment: number; totalInterest: number } {
  const monthlyRate = rate / 100 / 12;
  const monthlyPayment =
    (amount * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
    (Math.pow(1 + monthlyRate, months) - 1);
  const totalPayment = monthlyPayment * months;
  const totalInterest = totalPayment - amount;

  return {
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    totalPayment: Math.round(totalPayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
  };
}

// Savings projection
export function calculateSavingsProjection(
  monthlyAmount: number,
  months: number,
  interestRate: number = 3
): number {
  let total = 0;
  const monthlyRate = interestRate / 100 / 12;

  for (let i = 1; i <= months; i++) {
    total += monthlyAmount;
    total *= 1 + monthlyRate;
  }

  return Math.round(total * 100) / 100;
}
