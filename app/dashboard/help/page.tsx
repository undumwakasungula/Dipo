'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { FAQS, SUPPORT_CATEGORIES, PRIORITY_LEVELS } from '@/lib/help-support';
import { ChevronDown, Search, Mail, Phone, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

export default function HelpPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'faq' | 'contact'>('faq');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    category: 'account',
    priority: 'medium',
    email: user?.email || '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Filter FAQs
  const filteredFAQs = FAQS.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subject.trim() || !formData.description.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      // In production, this would be sent to backend
      toast.success('Support ticket created! We\'ll respond within 24 hours.');
      setFormData({
        subject: '',
        description: '',
        category: 'account',
        priority: 'medium',
        email: user?.email || '',
      });
    } catch (error) {
      toast.error('Failed to submit ticket');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Help & Support</h1>
        <p className="text-muted-foreground mt-1">Find answers and get support</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b">
        <button
          onClick={() => setActiveTab('faq')}
          className={`pb-3 px-4 font-medium border-b-2 transition ${
            activeTab === 'faq'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          FAQs & Knowledge Base
        </button>
        <button
          onClick={() => setActiveTab('contact')}
          className={`pb-3 px-4 font-medium border-b-2 transition ${
            activeTab === 'contact'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          Contact Support
        </button>
      </div>

      {/* FAQ Tab */}
      {activeTab === 'faq' && (
        <div className="space-y-6">
          {/* Search & Filter */}
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search FAQs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input w-full pl-10"
              />
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setSelectedCategory('')}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  selectedCategory === ''
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                All Categories
              </button>
              {['Account & Authentication', 'Wallet & Transactions', 'Loans', 'KYC & Verification', 'Savings & Goals', 'Technical & Security'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div className="space-y-3">
            {filteredFAQs.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No FAQs found. Try different search terms.</p>
              </div>
            ) : (
              filteredFAQs.map(faq => (
                <div key={faq.id} className="bg-white rounded-lg border border-gray-200">
                  <button
                    onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                    className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition"
                  >
                    <div className="text-left">
                      <p className="font-semibold text-gray-900">{faq.question}</p>
                      <p className="text-xs text-gray-500 mt-1">{faq.category}</p>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-600 transition ${
                        expandedFAQ === faq.id ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {expandedFAQ === faq.id && (
                    <div className="px-4 pb-4 border-t">
                      <p className="text-gray-700 mt-3">{faq.answer}</p>
                      <div className="text-xs text-gray-500 mt-4">
                        Views: {faq.views} | Helpful: {faq.helpful}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Contact Support Tab */}
      {activeTab === 'contact' && (
        <div className="grid md:grid-cols-3 gap-6">
          {/* Contact Information */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <Mail className="w-8 h-8 text-blue-600 mb-3" />
              <h3 className="font-semibold mb-2">Email Support</h3>
              <p className="text-sm text-gray-600">support@dipo.mw</p>
              <p className="text-xs text-gray-500 mt-2">Response within 24 hours</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <Phone className="w-8 h-8 text-green-600 mb-3" />
              <h3 className="font-semibold mb-2">Phone Support</h3>
              <p className="text-sm text-gray-600">+265 1 123 456</p>
              <p className="text-xs text-gray-500 mt-2">Mon-Fri: 8am-5pm MWT</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <MessageSquare className="w-8 h-8 text-purple-600 mb-3" />
              <h3 className="font-semibold mb-2">Chat Support</h3>
              <p className="text-sm text-gray-600">Available 24/7</p>
              <p className="text-xs text-gray-500 mt-2">Via DIPO app or web</p>
            </div>
          </div>

          {/* Support Form */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold mb-6">Submit a Support Ticket</h3>
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Subject</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Brief description of your issue"
                    className="input w-full"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input w-full"
                  >
                    {SUPPORT_CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="input w-full"
                  >
                    {PRIORITY_LEVELS.map(level => (
                      <option key={level.value} value={level.value}>{level.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Provide details about your issue..."
                    rows={5}
                    className="input w-full"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="button-primary w-full"
                >
                  {submitting ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
