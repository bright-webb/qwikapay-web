import React from 'react';
import { 
  Code2, 
  Terminal, 
  Webhook,
  Key,
  ArrowRight,
  Copy,
  CheckCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { PublicNav } from '../components/layout/PublicNav';
import { PublicFooter } from '../components/layout/PublicFooter';

const codeExamples = {
  createPayment: `// Create a payment request
const response = await fetch('https://api.willpay.com/v1/payments', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer wpk_live_...',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    amount: 49.99,
    currency: 'USD',
    description: 'Premium subscription',
  }),
});

const payment = await response.json();
// Returns: { id, qr_code_url, deep_link_url, expires_at }`,
  webhook: `// Webhook payload for payment.completed event
{
  "event": "payment.completed",
  "data": {
    "id": "pay_abc123",
    "amount": 49.99,
    "currency": "USD",
    "status": "completed",
    "merchant_id": "merch_xyz",
    "completed_at": "2024-01-15T10:30:00Z"
  }
}`,
};

const endpoints = [
  { method: 'POST', path: '/payments/create', description: 'Create a new payment request' },
  { method: 'GET', path: '/payments/:id', description: 'Get payment details by ID' },
  { method: 'POST', path: '/payments/:id/complete', description: 'Complete a pending payment' },
  { method: 'GET', path: '/payments', description: 'List all payments for merchant' },
  { method: 'POST', path: '/apikeys/create', description: 'Generate a new API key' },
  { method: 'GET', path: '/webhooks', description: 'List configured webhooks' },
  { method: 'POST', path: '/webhooks/create', description: 'Register a webhook endpoint' },
];

const sdks = [
  { name: 'Node.js', icon: '🟢', status: 'available' },
  { name: 'Python', icon: '🐍', status: 'available' },
  { name: 'PHP', icon: '🐘', status: 'coming' },
  { name: 'Ruby', icon: '💎', status: 'coming' },
  { name: 'Go', icon: '🔵', status: 'coming' },
];

export const DevelopersPage = () => {
  const [copied, setCopied] = React.useState(false);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50" data-testid="developers-page">
      <PublicNav />
      
      {/* Hero */}
      <section className="py-16 sm:py-24 bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-green-500/10 px-4 py-1.5 text-sm font-medium text-green-400 mb-6">
              <Terminal className="h-4 w-4" />
              Developer-first platform
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6">
              Build with WillPay API
            </h1>
            <p className="text-xl text-slate-400">
              Simple, powerful APIs to integrate WillPay payments into your application.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link to="/register">
                <Button size="lg" className="bg-green-500 hover:bg-green-600 text-white h-12 px-8" data-testid="get-api-keys-btn">
                  Get API Keys
                  <Key className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Start */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
              Quick Start
            </h2>
            <p className="text-lg text-slate-600 mb-8">
              Create a payment request with just a few lines of code.
            </p>
            
            <div className="bg-slate-900 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
                <div className="flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-slate-400" />
                  <span className="text-sm text-slate-400">JavaScript</span>
                </div>
                <button
                  onClick={() => copyCode(codeExamples.createPayment)}
                  className="flex items-center gap-1 text-sm text-slate-400 hover:text-white transition-colors"
                  data-testid="copy-code-btn"
                >
                  {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre className="p-4 overflow-x-auto">
                <code className="text-sm text-green-400 font-mono">
                  {codeExamples.createPayment}
                </code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* API Endpoints */}
      <section className="py-16 sm:py-24 bg-slate-50" data-testid="api-endpoints-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-8">
            API Endpoints
          </h2>
          
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Method</th>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Endpoint</th>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden sm:table-cell">Description</th>
                </tr>
              </thead>
              <tbody>
                {endpoints.map((endpoint, index) => (
                  <tr key={index} className="border-b border-slate-100 last:border-0">
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-mono font-medium rounded ${
                        endpoint.method === 'GET' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {endpoint.method}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-sm font-mono text-slate-900">/api{endpoint.path}</code>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 hidden sm:table-cell">
                      {endpoint.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Webhooks */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <Webhook className="h-5 w-5 text-green-600" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  Webhooks
                </h2>
              </div>
              <p className="text-lg text-slate-600 mb-6">
                Receive real-time notifications when payment events occur. 
                Configure multiple endpoints and subscribe to specific events.
              </p>
              
              <h3 className="font-semibold text-slate-900 mb-3">Available Events</h3>
              <ul className="space-y-2">
                {['payment.created', 'payment.completed', 'payment.expired', 'payout.completed'].map((event) => (
                  <li key={event} className="flex items-center gap-2 text-slate-600">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <code className="text-sm font-mono">{event}</code>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-slate-900 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-700">
                <span className="text-sm text-slate-400">Webhook Payload</span>
              </div>
              <pre className="p-4 overflow-x-auto">
                <code className="text-sm text-green-400 font-mono">
                  {codeExamples.webhook}
                </code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* SDKs */}
      <section className="py-16 sm:py-24 bg-slate-50" data-testid="sdks-section">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-8">
            Official SDKs
          </h2>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {sdks.map((sdk) => (
              <div
                key={sdk.name}
                className="bg-white rounded-xl border border-slate-200 p-6 text-center"
              >
                <div className="text-3xl mb-2">{sdk.icon}</div>
                <h3 className="font-semibold text-slate-900 mb-1">{sdk.name}</h3>
                <span className={`text-xs font-medium ${
                  sdk.status === 'available' 
                    ? 'text-green-600' 
                    : 'text-slate-400'
                }`}>
                  {sdk.status === 'available' ? 'Available' : 'Coming Soon'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-24 bg-slate-900">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to integrate?
          </h2>
          <p className="text-lg text-slate-400 mb-8">
            Sign up for a free account and get your API keys in seconds.
          </p>
          <Link to="/register">
            <Button size="lg" className="bg-green-500 hover:bg-green-600 text-white h-12 px-8" data-testid="cta-btn">
              Get API Keys
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default DevelopersPage;
