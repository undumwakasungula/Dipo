'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, Timestamp, orderBy, limit } from 'firebase/firestore';
import { Send, MessageSquare, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
}

const FINANCIAL_ADVICE = {
  savings: "To improve your savings, try setting up automatic deposits each month. Even small amounts add up over time. Start with your daily expenses - cutting unnecessary spending by 5% can add up significantly.",
  loans:  "Before applying for a loan, ensure your trust score is high. Make on-time payments on any existing obligations. Start with smaller loans to build your repayment history.",
  budgeting: "Create a budget by tracking your income and expenses. The 50/30/20 rule is helpful: 50% for needs, 30% for wants, 20% for savings.",
  trust_score: "Your trust score improves through consistent savings and on-time loan repayments. Regular transactions also help build your score. Keep your KYC verified.",
  kyc: "KYC verification unlocks full platform features. Ensure your documents are clear and match your personal information exactly.",
  investing: "Start investing small amounts. Diversify your portfolio to reduce risk. Consider consulting with a financial advisor for personalized advice.",
  emergency: "Build an emergency fund equal to 3-6 months of expenses. This protects you during unexpected situations.",
  debt: "Focus on paying high-interest debt first. Make consistent minimum payments on all debts. Avoid taking new loans while repaying existing ones.",
};

export default function AssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (!user) return;

      try {
        const messagesQuery = query(
          collection(db, 'chat_messages'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(50)
        );
        const messagesSnap = await getDocs(messagesQuery);
        const messagesList: Message[] = [];
        messagesSnap.forEach((doc) => {
          const data = doc.data();
          messagesList.push({
            id: doc.id,
            role: data.role,
            content: data.content,
            createdAt: data.createdAt?.toDate() || new Date(),
          });
        });
        setMessages(messagesList.reverse());
      } catch (error) {
        console.error('Error fetching messages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [user]);

  const generateAssistantResponse = (userMessage: string): string => {
    const lowercaseMessage = userMessage.toLowerCase();

    // Match keywords to provide relevant advice
    if (
      lowercaseMessage.includes('save') ||
      lowercaseMessage.includes('saving') ||
      lowercaseMessage.includes('money')
    ) {
      return FINANCIAL_ADVICE.savings;
    } else if (
      lowercaseMessage.includes('loan') ||
      lowercaseMessage.includes('borrow') ||
      lowercaseMessage.includes('credit')
    ) {
      return FINANCIAL_ADVICE.loans;
    } else if (
      lowercaseMessage.includes('budget') ||
      lowercaseMessage.includes('expense') ||
      lowercaseMessage.includes('spending')
    ) {
      return FINANCIAL_ADVICE.budgeting;
    } else if (
      lowercaseMessage.includes('trust score') ||
      lowercaseMessage.includes('credibility')
    ) {
      return FINANCIAL_ADVICE.trust_score;
    } else if (
      lowercaseMessage.includes('kyc') ||
      lowercaseMessage.includes('verification') ||
      lowercaseMessage.includes('verify')
    ) {
      return FINANCIAL_ADVICE.kyc;
    } else if (
      lowercaseMessage.includes('invest') ||
      lowercaseMessage.includes('investment') ||
      lowercaseMessage.includes('portfolio')
    ) {
      return FINANCIAL_ADVICE.investing;
    } else if (
      lowercaseMessage.includes('emergency') ||
      lowercaseMessage.includes('crisis') ||
      lowercaseMessage.includes('unexpected')
    ) {
      return FINANCIAL_ADVICE.emergency;
    } else if (
      lowercaseMessage.includes('debt') ||
      lowercaseMessage.includes('owe') ||
      lowercaseMessage.includes('repay')
    ) {
      return FINANCIAL_ADVICE.debt;
    } else {
      return "I can help you with financial advice! Ask me about savings, loans, budgeting, trust score, KYC verification, investing, emergency funds, or debt management.";
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !input.trim()) return;

    const userMessage = input.trim();
    setSending(true);

    try {
      // Add user message
      const userMsg = {
        id: Date.now().toString(),
        role: 'user' as const,
        content: userMessage,
        createdAt: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);

      // Save user message to Firestore
      await setDoc(doc(collection(db, 'chat_messages')), {
        userId: user.uid,
        role: 'user',
        content: userMessage,
        createdAt: Timestamp.now(),
      });

      // Generate assistant response
      const assistantContent = generateAssistantResponse(userMessage);

      // Add assistant message
      const assistantMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant' as const,
        content: assistantContent,
        createdAt: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);

      // Save assistant message to Firestore
      await setDoc(doc(collection(db, 'chat_messages')), {
        userId: user.uid,
        role: 'assistant',
        content: assistantContent,
        createdAt: Timestamp.now(),
      });

      setInput('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleClearChat = async () => {
    if (messages.length === 0) return;

    if (confirm('Are you sure you want to clear the chat history?')) {
      setMessages([]);
      // In a real app, you would delete messages from Firestore
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 h-[calc(100vh-200px)] flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Financial Assistant</h1>
          <p className="text-muted-foreground mt-1">Get personalized financial advice</p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={handleClearChat}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border hover:bg-muted transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Clear Chat
          </button>
        )}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto card space-y-4 p-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground mb-4">
                Start a conversation with your financial assistant
              </p>
              <div className="text-left space-y-2 max-w-sm mx-auto">
                <p className="text-sm font-medium">Try asking about:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• "How can I improve my savings?"</li>
                  <li>• "What's the best way to pay off debt?"</li>
                  <li>• "How does my trust score work?"</li>
                  <li>• "How should I create a budget?"</li>
                  <li>• "What should I do for emergencies?"</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {message.createdAt.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me about savings, loans, budgeting..."
          className="input flex-1"
          disabled={sending}
          required
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="button-primary px-4 flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
