import React, { useEffect, useState } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight,
  Loader2,
  Search
} from 'lucide-react';
import { Input } from '../../components/ui/input';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { transactionsAPI } from '../../lib/api';
import { formatCurrency, formatDateTime, getStatusColor } from '../../lib/utils';
import { toast } from 'sonner';

export const TransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await transactionsAPI.getAll();
        setTransactions(response.data);
        setFilteredTransactions(response.data);
      } catch (error) {
        toast.error('Failed to load transactions');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  useEffect(() => {
    const filtered = transactions.filter((t) => 
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.status.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredTransactions(filtered);
  }, [searchQuery, transactions]);

  return (
    <DashboardLayout>
      <div className="space-y-6" data-testid="transactions-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
            <p className="text-slate-600">View all your transaction history</p>
          </div>
          
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="search-input"
            />
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-slate-400 mx-auto" />
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="p-12 text-center">
              <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <ArrowUpRight className="h-6 w-6 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-2">
                {searchQuery ? 'No matching transactions' : 'No transactions yet'}
              </h3>
              <p className="text-slate-500">
                {searchQuery 
                  ? 'Try adjusting your search query' 
                  : 'Transactions will appear here when payments are completed.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Type</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Description</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden sm:table-cell">Status</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden md:table-cell">Date</th>
                    <th className="text-right px-6 py-3 text-sm font-semibold text-slate-900">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b border-slate-100 last:border-0 table-row-hover">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                            transaction.amount >= 0 ? 'bg-green-100' : 'bg-red-100'
                          }`}>
                            {transaction.amount >= 0 ? (
                              <ArrowDownRight className="h-4 w-4 text-green-600" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4 text-red-600" />
                            )}
                          </div>
                          <span className="font-medium text-slate-900 capitalize">
                            {transaction.type}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {transaction.description}
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getStatusColor(transaction.status)}`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm hidden md:table-cell">
                        {formatDateTime(transaction.created_at)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`font-medium ${transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {transaction.amount >= 0 ? '+' : ''}{formatCurrency(transaction.amount, transaction.currency)}
                        </span>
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

export default TransactionsPage;
