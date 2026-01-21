import React from 'react';
import { 
  QrCode, 
  Shield, 
  Zap, 
  Globe,
  Smartphone,
  BarChart3,
  Key,
  Webhook,
  ArrowRight,
  CreditCard,
  Bell,
  RefreshCw
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { PublicNav } from '../components/layout/PublicNav';
import { PublicFooter } from '../components/layout/PublicFooter';

const features = [
  {
    icon: QrCode,
    title: 'QR Code Payments',
    description: 'Generate instant QR codes for seamless in-person and online payments. Works across all devices and platforms.',
    category: 'Payments',
  },
  {
    icon: Smartphone,
    title: 'Mobile Deep Links',
    description: 'Direct customers to the WillPay app for one-tap payments. Seamless mobile experience.',
    category: 'Payments',
  },
  {
    icon: CreditCard,
    title: 'Payment Management',
    description: 'Create, track, and manage all your payments from a single dashboard. Full visibility into every transaction.',
    category: 'Payments',
  },
  {
    icon: RefreshCw,
    title: 'Real-time Status',
    description: 'Live payment status updates with automatic polling. Know instantly when payments complete.',
    category: 'Payments',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'Bank-level encryption, secure API keys, and compliance with global security standards.',
    category: 'Security',
  },
  {
    icon: Key,
    title: 'API Key Management',
    description: 'Generate and manage multiple API keys with granular permissions. Full control over access.',
    category: 'Developer',
  },
  {
    icon: Webhook,
    title: 'Webhooks',
    description: 'Receive real-time notifications for payment events. Automate your workflows.',
    category: 'Developer',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Comprehensive analytics and reporting. Track revenue, transactions, and growth metrics.',
    category: 'Business',
  },
  {
    icon: Zap,
    title: 'Instant Payouts',
    description: 'Withdraw your balance anytime. Fast payouts to your bank account.',
    category: 'Business',
  },
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Stay informed with in-app notifications, email alerts, and webhook events.',
    category: 'Business',
  },
  {
    icon: Globe,
    title: 'Global Payments',
    description: 'Accept payments from customers worldwide. Multi-currency support coming soon.',
    category: 'Payments',
  },
];

const categories = ['Payments', 'Security', 'Developer', 'Business'];

export const FeaturesPage = () => {
  return (
    <div className="min-h-screen bg-slate-50" data-testid="features-page">
      <PublicNav />
      
      {/* Hero */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-6">
              Powerful Features for Modern Payments
            </h1>
            <p className="text-xl text-slate-600">
              Everything you need to accept, manage, and grow your payment business.
            </p>
          </div>
        </div>
      </section>

      {/* Features by Category */}
      {categories.map((category) => (
        <section key={category} className="py-16 bg-slate-50 border-t border-slate-200" data-testid={`category-${category.toLowerCase()}`}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-8">{category}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {features
                .filter((f) => f.category === category)
                .map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <div
                      key={feature.title}
                      className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow"
                      data-testid={`feature-${index}`}
                    >
                      <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center mb-4">
                        <Icon className="h-6 w-6 text-green-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-slate-600 text-sm">
                        {feature.description}
                      </p>
                    </div>
                  );
                })}
            </div>
          </div>
        </section>
      ))}

      {/* CTA */}
      <section className="py-16 sm:py-24 bg-slate-900">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Start accepting payments today
          </h2>
          <p className="text-lg text-slate-400 mb-8">
            Create your free account and explore all features with no commitment.
          </p>
          <Link to="/register">
            <Button size="lg" className="bg-green-500 hover:bg-green-600 text-white h-12 px-8" data-testid="cta-btn">
              Get Started Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default FeaturesPage;
