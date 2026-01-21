import React from 'react';
import { 
  QrCode, 
  Smartphone, 
  CreditCard, 
  Bell,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { PublicNav } from '../components/layout/PublicNav';
import { PublicFooter } from '../components/layout/PublicFooter';

const steps = [
  {
    icon: CreditCard,
    title: 'Create a Payment Request',
    description: 'In your WillPay dashboard, enter the payment amount, currency, and optional description. You can also include customer email for receipts.',
    details: [
      'Set custom payment amounts',
      'Add payment descriptions',
      'Include customer details for receipts',
      'Payments expire after 10 minutes for security',
    ],
  },
  {
    icon: QrCode,
    title: 'Display the QR Code',
    description: 'A unique QR code is generated instantly. Display it on screen, print it, or share the payment link directly with your customer.',
    details: [
      'Instant QR code generation',
      'Shareable payment links',
      'Deep link for mobile apps',
      'Real-time countdown timer',
    ],
  },
  {
    icon: Smartphone,
    title: 'Customer Scans & Pays',
    description: 'Your customer opens their WillPay app, scans the QR code, and confirms the payment with a single tap.',
    details: [
      'One-tap payment confirmation',
      'Biometric authentication option',
      'Instant payment verification',
      'Digital receipt sent automatically',
    ],
  },
  {
    icon: Bell,
    title: 'Get Notified Instantly',
    description: 'Receive real-time notifications when payments complete. Funds are available in your WillPay balance immediately.',
    details: [
      'Real-time status updates',
      'Webhook notifications',
      'Dashboard notifications',
      'Email receipts',
    ],
  },
];

export const HowItWorksPage = () => {
  return (
    <div className="min-h-screen bg-slate-50" data-testid="how-it-works-page">
      <PublicNav />
      
      {/* Hero */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-6">
              How WillPay Works
            </h1>
            <p className="text-xl text-slate-600">
              Accept payments in four simple steps. No technical expertise required.
            </p>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-20">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isEven = index % 2 === 1;
              return (
                <div
                  key={step.title}
                  className={`flex flex-col lg:flex-row gap-12 items-center ${isEven ? 'lg:flex-row-reverse' : ''}`}
                  data-testid={`step-${index}`}
                >
                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100">
                        <Icon className="h-6 w-6 text-green-600" />
                      </div>
                      <span className="text-sm font-semibold text-green-600">
                        Step {index + 1}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                      {step.title}
                    </h2>
                    <p className="text-lg text-slate-600 mb-6">
                      {step.description}
                    </p>
                    <ul className="space-y-3">
                      {step.details.map((detail, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-600">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {/* Illustration */}
                  <div className="flex-1 w-full max-w-lg">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-8">
                      <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center">
                        <Icon className="h-16 w-16 text-slate-300" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24 bg-slate-900">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to get started?
          </h2>
          <p className="text-lg text-slate-400 mb-8">
            Create your free WillPay merchant account and start accepting payments today.
          </p>
          <Link to="/register">
            <Button size="lg" className="bg-green-500 hover:bg-green-600 text-white h-12 px-8" data-testid="cta-btn">
              Create Free Account
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default HowItWorksPage;
