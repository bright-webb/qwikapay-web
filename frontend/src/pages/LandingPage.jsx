import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, 
  Shield, 
  Zap, 
  Globe, 
  Smartphone,
  CheckCircle,
  QrCode,
  CreditCard
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { PublicNav } from '../components/layout/PublicNav';
import { PublicFooter } from '../components/layout/PublicFooter';

const features = [
  {
    icon: QrCode,
    title: 'QR Code Payments',
    description: 'Generate instant QR codes for seamless in-person and online payments.',
  },
  {
    icon: Smartphone,
    title: 'Mobile-First',
    description: 'Customers pay directly from their WillPay app with one tap.',
  },
  {
    icon: Shield,
    title: 'Secure by Design',
    description: 'Enterprise-grade security with end-to-end encryption.',
  },
  {
    icon: Zap,
    title: 'Instant Settlement',
    description: 'Receive funds in your account within minutes, not days.',
  },
  {
    icon: Globe,
    title: 'Global Reach',
    description: 'Accept payments from customers anywhere in the world.',
  },
  {
    icon: CreditCard,
    title: 'Low Fees',
    description: 'Competitive rates starting at just 1.9% + $0.30 per transaction.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Create Payment',
    description: 'Generate a payment request with amount and details.',
  },
  {
    number: '02',
    title: 'Share QR Code',
    description: 'Display or send the QR code to your customer.',
  },
  {
    number: '03',
    title: 'Customer Pays',
    description: 'Customer scans and confirms payment in WillPay app.',
  },
  {
    number: '04',
    title: 'Receive Funds',
    description: 'Money appears in your WillPay balance instantly.',
  },
];

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50" data-testid="landing-page">
      <PublicNav />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden hero-pattern">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fadeIn">
              <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-sm font-medium text-green-800 mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                Now accepting merchants
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight">
                Accept payments{' '}
                <span className="gradient-text">anywhere</span>{' '}
                with WillPay
              </h1>
              
              <p className="mt-6 text-lg text-slate-600 max-w-lg">
                The universal payment platform for modern businesses. Accept QR payments, 
                manage transactions, and grow your business with WillPay.
              </p>
              
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/register">
                  <Button size="lg" className="bg-slate-900 hover:bg-slate-800 h-12 px-8" data-testid="hero-get-started-btn">
                    Get Started Free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/developers">
                  <Button size="lg" variant="outline" className="h-12 px-8" data-testid="hero-docs-btn">
                    View Documentation
                  </Button>
                </Link>
              </div>
              
              <div className="mt-10 flex items-center gap-8">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-10 w-10 rounded-full border-2 border-white bg-slate-200"
                    />
                  ))}
                </div>
                <div className="text-sm text-slate-600">
                  <span className="font-semibold text-slate-900">5,000+</span> merchants trust WillPay
                </div>
              </div>
            </div>
            
            <div className="relative animate-slideUp lg:pl-8">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1753351057259-c3c6fdd5fcf3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHw0fHxwZXJzb24lMjBwYXlpbmclMjB3aXRoJTIwc21hcnRwaG9uZSUyMGNhZmV8ZW58MHx8fHwxNzY4OTY4NDMxfDA&ixlib=rb-4.1.0&q=85"
                  alt="Person paying with smartphone"
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 to-transparent" />
              </div>
              
              {/* Floating card */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-4 border border-slate-200 animate-fadeIn stagger-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Payment Received</p>
                    <p className="text-xs text-slate-500">$249.00 from John D.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 lg:py-28 bg-white" data-testid="features-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              Everything you need to accept payments
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              WillPay provides all the tools you need to manage payments, 
              track transactions, and grow your business.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group bg-slate-50 border border-slate-100 rounded-2xl p-8 hover:bg-white hover:border-slate-200 hover:shadow-lg transition-all duration-300"
                  data-testid={`feature-card-${index}`}
                >
                  <div className="feature-icon mb-6">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 lg:py-28 bg-slate-50" data-testid="how-it-works-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              How WillPay works
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Get started in minutes with our simple four-step process.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="relative"
                data-testid={`step-card-${index}`}
              >
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-slate-200 -translate-x-1/2" />
                )}
                <div className="bg-white rounded-xl p-6 border border-slate-200 relative z-10">
                  <div className="text-4xl font-bold text-green-500 mb-4">
                    {step.number}
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <Link to="/how-it-works">
              <Button variant="outline" size="lg" data-testid="learn-more-btn">
                Learn More
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-28 bg-slate-900" data-testid="cta-section">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to start accepting payments?
          </h2>
          <p className="text-lg text-slate-400 mb-8 max-w-2xl mx-auto">
            Join thousands of merchants who trust WillPay for their payment needs. 
            Get started in minutes with no setup fees.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button size="lg" className="bg-green-500 hover:bg-green-600 text-white h-12 px-8" data-testid="cta-signup-btn">
                Create Free Account
              </Button>
            </Link>
            <Link to="/developers">
              <Button size="lg" variant="outline" className="border-slate-600 text-white hover:bg-slate-800 h-12 px-8" data-testid="cta-contact-btn">
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default LandingPage;
