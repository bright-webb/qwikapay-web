import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Wallet,
  Loader2,
  DollarSign
} from 'lucide-react';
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
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { merchantAPI } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency, formatDateTime, getStatusColor } from '../../lib/utils';
import { toast } from 'sonner';

export const PayoutsPage = () => {
  const [payouts, setPayouts] = useState([]);
  const [balance, setBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    bank_account: '',
  });
  const { updateUser } = useAuth();

  const fetchData = async () => {
    try {
      const [payoutsRes, balanceRes] = await Promise.all([
        merchantAPI.getPayouts(),
        merchantAPI.getBalance(),
      ]);
      setPayouts(payoutsRes.data);
      setBalance(balanceRes.data.balance);
    } catch (error) {
      toast.error('Failed to load payouts');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreatePayout = async (e) => {
    e.preventDefault();
    
    const amount = parseFloat(formData.amount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (amount > balance) {
      toast.error('Insufficient balance');
      return;
    }

    if (!formData.bank_account) {
      toast.error('Please enter a bank account');
      return;
    }

    setIsCreating(true);
    try {
      await merchantAPI.createPayout({
        amount,
        bank_account: formData.bank_account,
      });
      
      toast.success('Payout initiated successfully');
      setDialogOpen(false);
      setFormData({ amount: '', bank_account: '' });
      fetchData();
      
      // Update user balance in context
      const profileRes = await merchantAPI.getProfile();
      updateUser(profileRes.data);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create payout');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6" data-testid="payouts-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Payouts</h1>
            <p className="text-slate-600">Withdraw funds to your bank account</p>
          </div>
          
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-slate-900 hover:bg-slate-800" data-testid="create-payout-btn">
                <Plus className="mr-2 h-4 w-4" />
                Request Payout
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Payout</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreatePayout} className="space-y-4 mt-4">
                {/* Available Balance */}
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-sm text-slate-600 mb-1">Available Balance</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {formatCurrency(balance)}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      max={balance}
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="pl-10"
                      data-testid="amount-input"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bank_account">Bank Account</Label>
                  <Input
                    id="bank_account"
                    placeholder="**** **** **** 1234"
                    value={formData.bank_account}
                    onChange={(e) => setFormData({ ...formData, bank_account: e.target.value })}
                    data-testid="bank-account-input"
                  />
                  <p className="text-xs text-slate-500">
                    Enter your bank account number ending
                  </p>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-slate-900 hover:bg-slate-800"
                  disabled={isCreating || balance <= 0}
                  data-testid="submit-payout-btn"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Request Payout'
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Balance Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-6" data-testid="balance-card">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-green-100 flex items-center justify-center">
              <Wallet className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-slate-600">Available Balance</p>
              <p className="text-3xl font-bold text-slate-900">
                {formatCurrency(balance)}
              </p>
            </div>
          </div>
        </div>

        {/* Payouts Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-slate-400 mx-auto" />
            </div>
          ) : payouts.length === 0 ? (
            <div className="p-12 text-center">
              <Wallet className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No payouts yet</h3>
              <p className="text-slate-500">
                Request a payout when you have available balance.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Amount</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Bank Account</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden sm:table-cell">Status</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden md:table-cell">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payouts.map((payout) => (
                    <tr key={payout.id} className="border-b border-slate-100 last:border-0 table-row-hover">
                      <td className="px-6 py-4">
                        <span className="font-medium text-slate-900">
                          {formatCurrency(payout.amount)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-mono text-sm">
                        {payout.bank_account}
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatusColor(payout.status)}`}>
                          {payout.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm hidden md:table-cell">
                        {formatDateTime(payout.created_at)}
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

export default PayoutsPage;
