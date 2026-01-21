import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Key,
  Loader2,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  AlertTriangle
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
import { apiKeysAPI } from '../../lib/api';
import { formatDateTime } from '../../lib/utils';
import { toast } from 'sonner';

export const ApiKeysPage = () => {
  const [apiKeys, setApiKeys] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newKey, setNewKey] = useState(null);
  const [deleteKey, setDeleteKey] = useState(null);
  const [keyName, setKeyName] = useState('');
  const [showKeys, setShowKeys] = useState({});

  const fetchApiKeys = async () => {
    try {
      const response = await apiKeysAPI.getAll();
      setApiKeys(response.data);
    } catch (error) {
      toast.error('Failed to load API keys');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApiKeys();
  }, []);

  const handleCreateKey = async (e) => {
    e.preventDefault();
    
    if (!keyName.trim()) {
      toast.error('Please enter a name for the API key');
      return;
    }

    setIsCreating(true);
    try {
      const response = await apiKeysAPI.create({ name: keyName });
      setNewKey(response.data);
      setKeyName('');
      fetchApiKeys();
      toast.success('API key created');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create API key');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteKey = async () => {
    if (!deleteKey) return;
    
    try {
      await apiKeysAPI.delete(deleteKey.id);
      setApiKeys(apiKeys.filter(k => k.id !== deleteKey.id));
      toast.success('API key deleted');
    } catch (error) {
      toast.error('Failed to delete API key');
    } finally {
      setDeleteKey(null);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const toggleShowKey = (keyId) => {
    setShowKeys(prev => ({ ...prev, [keyId]: !prev[keyId] }));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6" data-testid="api-keys-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">API Keys</h1>
            <p className="text-slate-600">Manage your API keys for integration</p>
          </div>
          
          <Dialog open={createDialogOpen} onOpenChange={(open) => {
            setCreateDialogOpen(open);
            if (!open) {
              setNewKey(null);
              setKeyName('');
            }
          }}>
            <DialogTrigger asChild>
              <Button className="bg-slate-900 hover:bg-slate-800" data-testid="create-key-btn">
                <Plus className="mr-2 h-4 w-4" />
                Create API Key
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {newKey ? 'API Key Created' : 'Create API Key'}
                </DialogTitle>
              </DialogHeader>
              
              {newKey ? (
                <div className="space-y-4 mt-4">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex gap-3">
                      <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-yellow-800">Save your API key</p>
                        <p className="text-sm text-yellow-700 mt-1">
                          This is the only time you'll see this key. Copy it now and store it securely.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>API Key</Label>
                    <div className="flex gap-2">
                      <Input
                        value={newKey.key}
                        readOnly
                        className="font-mono text-sm"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(newKey.key)}
                        data-testid="copy-new-key-btn"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <Button
                    className="w-full"
                    onClick={() => {
                      setCreateDialogOpen(false);
                      setNewKey(null);
                    }}
                  >
                    Done
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleCreateKey} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="keyName">Key Name</Label>
                    <Input
                      id="keyName"
                      placeholder="e.g., Production, Staging"
                      value={keyName}
                      onChange={(e) => setKeyName(e.target.value)}
                      data-testid="key-name-input"
                    />
                    <p className="text-xs text-slate-500">
                      Give your API key a descriptive name for easy identification
                    </p>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-slate-900 hover:bg-slate-800"
                    disabled={isCreating}
                    data-testid="submit-key-btn"
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Create API Key'
                    )}
                  </Button>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </div>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteKey} onOpenChange={() => setDeleteKey(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete API Key</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{deleteKey?.name}"? This action cannot be undone 
                and any applications using this key will stop working.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteKey}
                className="bg-red-600 hover:bg-red-700"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* API Keys Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-slate-400 mx-auto" />
            </div>
          ) : apiKeys.length === 0 ? (
            <div className="p-12 text-center">
              <Key className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No API keys yet</h3>
              <p className="text-slate-500 mb-4">
                Create an API key to integrate WillPay into your application.
              </p>
              <Button 
                onClick={() => setCreateDialogOpen(true)}
                className="bg-slate-900 hover:bg-slate-800"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create API Key
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Name</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900">Key</th>
                    <th className="text-left px-6 py-3 text-sm font-semibold text-slate-900 hidden sm:table-cell">Created</th>
                    <th className="text-right px-6 py-3 text-sm font-semibold text-slate-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {apiKeys.map((apiKey) => (
                    <tr key={apiKey.id} className="border-b border-slate-100 last:border-0 table-row-hover">
                      <td className="px-6 py-4">
                        <span className="font-medium text-slate-900">
                          {apiKey.name}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <code className="text-sm font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded">
                            {showKeys[apiKey.id] ? apiKey.key : apiKey.key.replace(/./g, '•')}
                          </code>
                          <button
                            onClick={() => toggleShowKey(apiKey.id)}
                            className="text-slate-400 hover:text-slate-600"
                          >
                            {showKeys[apiKey.id] ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm hidden sm:table-cell">
                        {formatDateTime(apiKey.created_at)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => copyToClipboard(apiKey.key)}
                            data-testid={`copy-key-${apiKey.id}`}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteKey(apiKey)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            data-testid={`delete-key-${apiKey.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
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

export default ApiKeysPage;
