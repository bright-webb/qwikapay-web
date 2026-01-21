import React from 'react';
import { 
  Target, 
  Users, 
  Globe,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { PublicNav } from '../components/layout/PublicNav';
import { PublicFooter } from '../components/layout/PublicFooter';

const values = [
  {
    icon: Target,
    title: 'Mission-Driven',
    description: 'We believe in making payments accessible to everyone. Our mission is to simplify financial transactions for businesses of all sizes.',
  },
  {
    icon: Users,
    title: 'Customer-First',
    description: 'Every feature we build starts with understanding our customers. We listen, learn, and build solutions that truly help.',
  },
  {
    icon: Globe,
    title: 'Global Mindset',
    description: 'We\'re building for the world. Our platform is designed to work seamlessly across borders and currencies.',
  },
];

const stats = [
  { value: '5,000+', label: 'Merchants' },
  { value: '$10M+', label: 'Processed' },
  { value: '99.9%', label: 'Uptime' },
  { value: '50+', label: 'Countries' },
];

const team = [
  { name: 'Sarah Chen', role: 'CEO & Co-founder', initial: 'SC' },
  { name: 'Marcus Williams', role: 'CTO & Co-founder', initial: 'MW' },
  { name: 'Elena Rodriguez', role: 'VP Engineering', initial: 'ER' },
  { name: 'David Park', role: 'VP Product', initial: 'DP' },
];

export const AboutPage = () => {
  return (
    <div className="min-h-screen bg-slate-50" data-testid="about-page">
      <PublicNav />
      
      {/* Hero */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-6">
                Building the future of payments
              </h1>
              <p className="text-xl text-slate-600 mb-8">
                WillPay was founded with a simple idea: payments should be easy, 
                fast, and accessible to everyone. We're on a mission to make that a reality.
              </p>
              <p className="text-lg text-slate-600">
                As a product of <strong className="text-slate-900">CherryCo</strong>, 
                we combine innovative technology with deep fintech expertise to deliver 
                a payment platform that truly works for modern businesses.
              </p>
            </div>
            
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1677078610152-8a627d8ced8d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxOTB8MHwxfHNlYXJjaHw0fHxtb2Rlcm4lMjB0ZWNoJTIwb2ZmaWNlJTIwdGVhbSUyMGNvbGxhYm9yYXRpb258ZW58MHx8fHwxNzY4OTY4NDM0fDA&ixlib=rb-4.1.0&q=85"
                alt="Team collaboration"
                className="rounded-2xl shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-slate-900" data-testid="stats-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-4xl sm:text-5xl font-bold text-white mb-2">
                  {stat.value}
                </div>
                <div className="text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 sm:py-24 bg-slate-50" data-testid="values-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Our Values
            </h2>
            <p className="text-lg text-slate-600">
              These principles guide everything we do at WillPay.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-3 gap-8">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <div
                  key={value.title}
                  className="bg-white rounded-xl border border-slate-200 p-8 text-center"
                >
                  <div className="h-14 w-14 rounded-xl bg-green-100 flex items-center justify-center mx-auto mb-6">
                    <Icon className="h-7 w-7 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">
                    {value.title}
                  </h3>
                  <p className="text-slate-600">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 sm:py-24 bg-white" data-testid="team-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Leadership Team
            </h2>
            <p className="text-lg text-slate-600">
              Meet the people building WillPay.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member) => (
              <div key={member.name} className="text-center">
                <div className="h-24 w-24 rounded-full bg-slate-200 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-slate-600">{member.initial}</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{member.name}</h3>
                <p className="text-sm text-slate-500">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24 bg-slate-900">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Join us on our journey
          </h2>
          <p className="text-lg text-slate-400 mb-8">
            Whether you're a merchant looking for better payments or a developer 
            interested in building with us, we'd love to hear from you.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button size="lg" className="bg-green-500 hover:bg-green-600 text-white h-12 px-8" data-testid="cta-signup-btn">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="mailto:hello@willpay.com">
              <Button size="lg" variant="outline" className="border-slate-600 text-white hover:bg-slate-800 h-12 px-8" data-testid="cta-contact-btn">
                Contact Us
              </Button>
            </a>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default AboutPage;
