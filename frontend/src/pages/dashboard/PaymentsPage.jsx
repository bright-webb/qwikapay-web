import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  QrCode, 
  ExternalLink,
  Clock,
  Loader2,
  X,
  Copy,
  CheckCircle
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { paymentsAPI } from '../../lib/api';
import { formatCurrency, formatDateTime, getStatusColor, calculateTimeRemaining } from '../../lib/utils';
import { toast } from 'sonner';

export const PaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [viewPayment, setViewPayment] = useState(null);
  const [formData, setFormData] = useState({
    amount: '',
    currency: 'USD',
    description: '',
    customer_email: '',
  });

  const fetchPayments = async () => {
    try {
      const response = await paymentsAPI.getAll();
      setPayments(response.data);
    } catch (error) {
      toast.error('Failed to load payments');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // Polling for pending payments
  useEffect(() => {
    if (!viewPayment || viewPayment.status !== 'pending') return;

    const interval = setInterval(async () => {
      try {
        const response = await paymentsAPI.getById(viewPayment.id);
        if (response.data.status !== 'pending') {
          setViewPayment(response.data);
          fetchPayments();
          if (response.data.status === 'completed') {
            toast.success('Payment completed!');
          }
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [viewPayment]);

  const handleCreatePayment = async (e) => {
    e.preventDefault();
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setIsCreating(true);
    try {
      const response = await paymentsAPI.create({
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        description: formData.description || undefined,
        customer_email: formData.customer_email || undefined,
      });
      
      setPayments([response.data, ...payments]);
      setViewPayment(response.data);
      setCreateDialogOpen(false);
      setFormData({ amount: '', currency: 'USD', description: '', customer_email: '' });
      toast.success('Payment created successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create payment');
    } finally {
      setIsCreating(false);
    }
  };

  const handleCompletePayment = async (paymentId) => {
    try {
      const response = await paymentsAPI.complete(paymentId);
      setViewPayment(response.data);
      fetchPayments();
      toast.success('Payment completed!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to complete payment');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6" data-testid="payments-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
            <p className="text-slate-600">Create and manage payment requests</p>
          </div>
          
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-slate-900 hover:bg-slate-800" data-testid="create-payment-btn">
                <Plus className="mr-2 h-4 w-4" />
                Create Payment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Payment Request</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreatePayment} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      data-testid="amount-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      value={formData.currency}
                      onValueChange={(value) => setFormData({ ...formData, currency: value })}
                    >
                      <SelectTrigger data-testid="currency-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <Input
                    id="description"
                    placeholder="Payment for..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    data-testid="description-input"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="customer_email">Customer Email (optional)</Label>
                  <Input
                    id="customer_email"
                    type="email"
                    placeholder="customer@example.com"
                    value={formData.customer_email}
                    onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                    data-testid="customer-email-input"
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-slate-900 hover:bg-slate-800"
                  disabled={isCreating}
                  data-testid="submit-payment-btn"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Payment'
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Payment View Dialog */}
        {viewPayment && (
          <Dialog open={!!viewPayment} onOpenChange={() => setViewPayment(null)}>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Payment Details</DialogTitle>
              </DialogHeader>
              <PaymentView 
                payment={viewPayment} 
                onComplete={handleCompletePayment}
                onCopy={copyToClipboard}
              />
            </DialogContent>
          </Dialog>
        )}

        {/* Payments Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-slate-400 mx-auto" />
            </div>
          ) : payments.length === 0 ? (
            <div className="p-12 text-center">
              <QrCode className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No payments yet</h3>
              <p className="text-slate-500 mb-4">Create your first payment request to get started.</p>
              <Button 
                onClick={() => setCreateDialogOpen(true)}
                className="bg-slate-900 hover:bg-slate-800"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Payment
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Amount</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Status</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden sm:table-cell">Description</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden md:table-cell">Created</th>
                    <th className="text-right px-6 py-3 text-sm font-semibold text-slate-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-slate-100 last:border-0 table-row-hover">
                      <td className="px-6 py-4">
                        <span className="font-medium text-slate-900">
                          {formatCurrency(payment.amount, payment.currency)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatusColor(payment.status)}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 hidden sm:table-cell">
                        {payment.description || '-'}
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm hidden md:table-cell">
                        {formatDateTime(payment.created_at)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setViewPayment(payment)}
                          data-testid={`view-payment-${payment.id}`}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

const PaymentView = ({ payment, onComplete, onCopy }) => {
  const [timeRemaining, setTimeRemaining] = useState(
    calculateTimeRemaining(payment.expires_at)
  );

  useEffect(() => {
    if (payment.status !== 'pending') return;

    const interval = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining(payment.expires_at));
    }, 1000);

    return () => clearInterval(interval);
  }, [payment]);

  return (
    <div className="space-y-6" data-testid="payment-view">
      {/* Status */}
      <div className="text-center">
        <span className={`inline-flex px-3 py-1.5 text-sm font-medium rounded-full ${getStatusColor(payment.status)}`}>
          {payment.status === 'pending' && <Clock className="h-4 w-4 mr-1.5" />}
          {payment.status === 'completed' && <CheckCircle className="h-4 w-4 mr-1.5" />}
          {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
        </span>
      </div>

      {/* Amount */}
      <div className="text-center">
        <p className="text-4xl font-bold text-slate-900">
          {formatCurrency(payment.amount, payment.currency)}
        </p>
        {payment.description && (
          <p className="text-slate-600 mt-2">{payment.description}</p>
        )}
      </div>

      {/* QR Code */}
      {payment.status === 'pending' && (
        <>
          <div className="flex justify-center">
            <div className="qr-container">
              <QRCodeSVG
                value={payment.qr_code_url}
                size={200}
                level="H"
                includeMargin
              />
            </div>
          </div>

          {/* Timer */}
          <div className="text-center">
            <p className="text-sm text-slate-500 mb-1">Expires in</p>
            <p className={`text-2xl font-mono font-bold ${timeRemaining.urgent ? 'timer-urgent' : 'text-slate-900'}`}>
              {timeRemaining.text}
            </p>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Button
              className="w-full bg-green-600 hover:bg-green-700"
              onClick={() => onComplete(payment.id)}
              data-testid="complete-payment-btn"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Complete Payment (Simulate)
            </Button>
            
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => onCopy(payment.qr_code_url)}
                data-testid="copy-link-btn"
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy Link
              </Button>
              <Button
                variant="outline"
                onClick={() => window.open(payment.deep_link_url, '_blank')}
                data-testid="open-app-btn"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Open in App
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Completed State */}
      {payment.status === 'completed' && (
        <div className="text-center py-4">
          <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <p className="text-slate-600">
            Payment completed at {formatDateTime(payment.completed_at)}
          </p>
        </div>
      )}

      {/* Expired State */}
      {payment.status === 'expired' && (
        <div className="text-center py-4">
          <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <X className="h-8 w-8 text-slate-400" />
          </div>
          <p className="text-slate-600">This payment has expired</p>
        </div>
      )}

      {/* Payment ID */}
      <div className="pt-4 border-t border-slate-200">
        <p className="text-xs text-slate-400 text-center">
          Payment ID: <code className="font-mono">{payment.id}</code>
        </p>
      </div>
    </div>
  );
};

export default PaymentsPage;
