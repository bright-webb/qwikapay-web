import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Webhook,
  Loader2,
  Trash2,
  Send,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Checkbox } from '../../components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { webhooksAPI } from '../../lib/api';
import { formatDateTime } from '../../lib/utils';
import { toast } from 'sonner';

const WEBHOOK_EVENTS = [
  { id: 'payment.created', label: 'Payment Created' },
  { id: 'payment.completed', label: 'Payment Completed' },
  { id: 'payment.expired', label: 'Payment Expired' },
  { id: 'payout.completed', label: 'Payout Completed' },
];

export const WebhooksPage = () => {
  const [webhooks, setWebhooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteWebhook, setDeleteWebhook] = useState(null);
  const [formData, setFormData] = useState({
    url: '',
    events: [],
  });

  const fetchWebhooks = async () => {
    try {
      const response = await webhooksAPI.getAll();
      setWebhooks(response.data);
    } catch (error) {
      toast.error('Failed to load webhooks');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWebhooks();
  }, []);

  const handleCreateWebhook = async (e) => {
    e.preventDefault();
    
    if (!formData.url.trim()) {
      toast.error('Please enter a webhook URL');
      return;
    }

    if (formData.events.length === 0) {
      toast.error('Please select at least one event');
      return;
    }

    setIsCreating(true);
    try {
      await webhooksAPI.create({
        url: formData.url,
        events: formData.events,
      });
      
      setCreateDialogOpen(false);
      setFormData({ url: '', events: [] });
      fetchWebhooks();
      toast.success('Webhook created');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create webhook');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteWebhook = async () => {
    if (!deleteWebhook) return;
    
    try {
      await webhooksAPI.delete(deleteWebhook.id);
      setWebhooks(webhooks.filter(w => w.id !== deleteWebhook.id));
      toast.success('Webhook deleted');
    } catch (error) {
      toast.error('Failed to delete webhook');
    } finally {
      setDeleteWebhook(null);
    }
  };

  const handleTestWebhook = async () => {
    setIsTesting(true);
    try {
      await webhooksAPI.test();
      toast.success('Test webhook sent successfully');
    } catch (error) {
      toast.error('Failed to send test webhook');
    } finally {
      setIsTesting(false);
    }
  };

  const toggleEvent = (eventId) => {
    setFormData(prev => ({
      ...prev,
      events: prev.events.includes(eventId)
        ? prev.events.filter(e => e !== eventId)
        : [...prev.events, eventId],
    }));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6" data-testid="webhooks-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Webhooks</h1>
            <p className="text-slate-600">Receive real-time notifications for events</p>
          </div>
          
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleTestWebhook}
              disabled={isTesting}
              data-testid="test-webhook-btn"
            >
              {isTesting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Test Webhook
            </Button>
            
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-slate-900 hover:bg-slate-800" data-testid="create-webhook-btn">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Webhook
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Webhook Endpoint</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateWebhook} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="url">Endpoint URL</Label>
                    <Input
                      id="url"
                      type="url"
                      placeholder="https://your-app.com/webhooks"
                      value={formData.url}
                      onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                      data-testid="webhook-url-input"
                    />
                  </div>
                  
                  <div className="space-y-3">
                    <Label>Events to subscribe</Label>
                    <div className="space-y-2">
                      {WEBHOOK_EVENTS.map((event) => (
                        <div key={event.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={event.id}
                            checked={formData.events.includes(event.id)}
                            onCheckedChange={() => toggleEvent(event.id)}
                            data-testid={`event-${event.id}`}
                          />
                          <Label
                            htmlFor={event.id}
                            className="text-sm font-normal cursor-pointer"
                          >
                            {event.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-slate-900 hover:bg-slate-800"
                    disabled={isCreating}
                    data-testid="submit-webhook-btn"
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Add Webhook'
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteWebhook} onOpenChange={() => setDeleteWebhook(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Webhook</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this webhook? You will no longer receive 
                notifications at this endpoint.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteWebhook}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Webhooks Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-slate-400 mx-auto" />
            </div>
          ) : webhooks.length === 0 ? (
            <div className="p-12 text-center">
              <Webhook className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No webhooks configured</h3>
              <p className="text-slate-500 mb-4">
                Add a webhook endpoint to receive real-time event notifications.
              </p>
              <Button 
                onClick={() => setCreateDialogOpen(true)}
                className="bg-slate-900 hover:bg-slate-800"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Webhook
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Endpoint</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden sm:table-cell">Events</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden md:table-cell">Status</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden lg:table-cell">Created</th>
                    <th className="text-right px-6 py-3 text-sm font-semibold text-slate-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {webhooks.map((webhook) => (
                    <tr key={webhook.id} className="border-b border-slate-100 last:border-0 table-row-hover">
                      <td className="px-6 py-4">
                        <code className="text-sm font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded">
                          {webhook.url}
                        </code>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {webhook.events.slice(0, 2).map((event) => (
                            <span
                              key={event}
                              className="px-2 py-0.5 text-xs font-medium bg-slate-100 text-slate-700 rounded"
                            >
                              {event}
                            </span>
                          ))}
                          {webhook.events.length > 2 && (
                            <span className="px-2 py-0.5 text-xs font-medium bg-slate-100 text-slate-700 rounded">
                              +{webhook.events.length - 2} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
                          webhook.active 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {webhook.active ? (
                            <>
                              <CheckCircle className="h-3 w-3" />
                              Active
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3 w-3" />
                              Disabled
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm hidden lg:table-cell">
                        {formatDateTime(webhook.created_at)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteWebhook(webhook)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          data-testid={`delete-webhook-${webhook.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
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

export default WebhooksPage;
