import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Wallet, 
  Clock, 
  CheckCircle, 
  XCircle,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { paymentsAPI } from '../lib/api';
import { formatCurrency, calculateTimeRemaining } from '../lib/utils';
import { toast } from 'sonner';

export const PaymentCheckoutPage = () => {
  const { paymentId } = useParams();
  const [payment, setPayment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCompleting, setIsCompleting] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        const response = await paymentsAPI.getById(paymentId);
        setPayment(response.data);
        if (response.data.status === 'pending') {
          setTimeRemaining(calculateTimeRemaining(response.data.expires_at));
        }
      } catch (error) {
        setError('Payment not found');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPayment();
  }, [paymentId]);

  // Timer countdown
  useEffect(() => {
    if (!payment || payment.status !== 'pending') return;

    const interval = setInterval(() => {
      const remaining = calculateTimeRemaining(payment.expires_at);
      setTimeRemaining(remaining);
      
      if (remaining.expired) {
        setPayment({ ...payment, status: 'expired' });
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [payment]);

  // Polling for payment status
  useEffect(() => {
    if (!payment || payment.status !== 'pending') return;

    const interval = setInterval(async () => {
      try {
        const response = await paymentsAPI.getById(paymentId);
        if (response.data.status !== 'pending') {
          setPayment(response.data);
          if (response.data.status === 'completed') {
            toast.success('Payment completed!');
          }
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [payment, paymentId]);

  const handleCompletePayment = async () => {
    setIsCompleting(true);
    try {
      const response = await paymentsAPI.complete(paymentId);
      setPayment(response.data);
      toast.success('Payment completed successfully!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to complete payment');
    } finally {
      setIsCompleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center">
          <XCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Payment Not Found</h1>
          <p className="text-slate-600">This payment link is invalid or has expired.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50" data-testid="payment-checkout-page">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-lg px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900">
              <Wallet className="h-4 w-4 text-green-500" />
            </div>
            <span className="text-lg font-bold text-slate-900">WillPay</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-lg px-4 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Merchant Info */}
          <div className="bg-slate-900 px-6 py-4 text-center">
            <p className="text-sm text-slate-400">Pay to</p>
            <p className="text-lg font-semibold text-white">{payment.merchant_name}</p>
          </div>

          {/* Payment Details */}
          <div className="p-6 space-y-6">
            {/* Status Badge */}
            <div className="flex justify-center">
              <span className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-full ${
                payment.status === 'pending' 
                  ? 'bg-yellow-100 text-yellow-800' 
                  : payment.status === 'completed'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-slate-100 text-slate-800'
              }`}>
                {payment.status === 'pending' && <Clock className="h-4 w-4" />}
                {payment.status === 'completed' && <CheckCircle className="h-4 w-4" />}
                {payment.status === 'expired' && <XCircle className="h-4 w-4" />}
                {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
              </span>
            </div>

            {/* Amount */}
            <div className="text-center">
              <p className="text-5xl font-bold text-slate-900">
                {formatCurrency(payment.amount, payment.currency)}
              </p>
              {payment.description && (
                <p className="text-slate-600 mt-2">{payment.description}</p>
              )}
            </div>

            {/* Pending State */}
            {payment.status === 'pending' && (
              <>
                {/* QR Code */}
                <div className="flex justify-center">
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <QRCodeSVG
                      value={payment.qr_code_url}
                      size={200}
                      level="H"
                      includeMargin
                    />
                  </div>
                </div>

                {/* Timer */}
                {timeRemaining && (
                  <div className="text-center">
                    <p className="text-sm text-slate-500 mb-1">Expires in</p>
                    <p className={`text-3xl font-mono font-bold ${
                      timeRemaining.urgent ? 'text-red-500 animate-pulse' : 'text-slate-900'
                    }`}>
                      {timeRemaining.text}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="space-y-3">
                  <Button
                    className="w-full h-12 bg-green-600 hover:bg-green-700 text-white"
                    onClick={handleCompletePayment}
                    disabled={isCompleting}
                    data-testid="complete-payment-btn"
                  >
                    {isCompleting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Complete Payment
                      </>
                    )}
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full h-12"
                    onClick={() => window.open(payment.deep_link_url, '_blank')}
                    data-testid="open-app-btn"
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Open in WillPay App
                  </Button>
                </div>

                <p className="text-xs text-center text-slate-500">
                  Scan the QR code with your WillPay app or click "Complete Payment" to simulate.
                </p>
              </>
            )}

            {/* Completed State */}
            {payment.status === 'completed' && (
              <div className="text-center py-6">
                <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-10 w-10 text-green-600" />
                </div>
                <h2 className="text-xl font-semibold text-slate-900 mb-2">
                  Payment Successful
                </h2>
                <p className="text-slate-600">
                  Your payment has been processed successfully.
                </p>
              </div>
            )}

            {/* Expired State */}
            {payment.status === 'expired' && (
              <div className="text-center py-6">
                <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <XCircle className="h-10 w-10 text-slate-400" />
                </div>
                <h2 className="text-xl font-semibold text-slate-900 mb-2">
                  Payment Expired
                </h2>
                <p className="text-slate-600">
                  This payment request has expired. Please request a new payment link.
                </p>
              </div>
            )}

            {/* Payment ID */}
            <div className="pt-4 border-t border-slate-200">
              <p className="text-xs text-slate-400 text-center">
                Payment ID: <code className="font-mono">{payment.id}</code>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-center text-slate-500 mt-6">
          Powered by WillPay • Secure Payment Processing
        </p>
      </main>
    </div>
  );
};

export default PaymentCheckoutPage;
