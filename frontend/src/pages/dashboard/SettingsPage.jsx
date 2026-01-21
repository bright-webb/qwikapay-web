import React, { useState } from 'react';
import { 
  Save,
  Loader2,
  User,
  Building,
  Bell
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Switch } from '../../components/ui/switch';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import { merchantAPI } from '../../lib/api';
import { toast } from 'sonner';

export const SettingsPage = () => {
  const { user, updateUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    business_name: user?.business_name || '',
    notify_payments: true,
    notify_payouts: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.full_name.trim() || !formData.business_name.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    try {
      const response = await merchantAPI.updateProfile({
        full_name: formData.full_name,
        business_name: formData.business_name,
      });
      
      updateUser(response.data);
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save settings');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl" data-testid="settings-page">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-slate-600">Manage your account preferences</p>
        </div>

        {/* Profile Settings */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <User className="h-5 w-5 text-slate-600" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">Profile Information</h2>
                <p className="text-sm text-slate-500">Update your personal details</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="John Smith"
                  data-testid="fullname-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  value={user?.email || ''}
                  disabled
                  className="bg-slate-50"
                />
                <p className="text-xs text-slate-500">Email cannot be changed</p>
              </div>
            </div>
          </div>

          {/* Business Settings */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <Building className="h-5 w-5 text-slate-600" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">Business Information</h2>
                <p className="text-sm text-slate-500">Update your business details</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="business_name">Business Name</Label>
                <Input
                  id="business_name"
                  value={formData.business_name}
                  onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                  placeholder="Acme Inc."
                  data-testid="business-input"
                />
                <p className="text-xs text-slate-500">
                  This name will be displayed to customers during payments
                </p>
              </div>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
                <Bell className="h-5 w-5 text-slate-600" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">Notifications</h2>
                <p className="text-sm text-slate-500">Configure your notification preferences</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-900">Payment Notifications</p>
                  <p className="text-sm text-slate-500">Get notified when you receive payments</p>
                </div>
                <Switch
                  checked={formData.notify_payments}
                  onCheckedChange={(checked) => 
                    setFormData({ ...formData, notify_payments: checked })
                  }
                  data-testid="notify-payments-switch"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-900">Payout Notifications</p>
                  <p className="text-sm text-slate-500">Get notified when payouts are processed</p>
                </div>
                <Switch
                  checked={formData.notify_payouts}
                  onCheckedChange={(checked) => 
                    setFormData({ ...formData, notify_payouts: checked })
                  }
                  data-testid="notify-payouts-switch"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <Button
            type="submit"
            className="bg-slate-900 hover:bg-slate-800"
            disabled={isLoading}
            data-testid="save-settings-btn"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
