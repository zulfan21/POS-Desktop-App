import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Download, 
  Upload, 
  Database,
  CheckCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

export function BackupPage() {
  const { refreshData } = useData();
  const { user } = useAuth();
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const handleBackup = async () => {
    setIsBackingUp(true);
    try {
      const result = await window.electronAPI.db.backup();
      if (result.success) {
        toast.success(`Backup saved to: ${result.path}`);
      } else {
        toast.info('Backup cancelled');
      }
    } catch (error) {
      toast.error('Failed to backup database');
    }
    setIsBackingUp(false);
  };

  const handleRestore = async () => {
    if (!confirm('This will replace all current data. Are you sure?')) {
      return;
    }

    setIsRestoring(true);
    try {
      const result = await window.electronAPI.db.restore();
      if (result.success) {
        await refreshData();
        toast.success('Database restored successfully');
      } else if (result.error) {
        toast.error(`Restore failed: ${result.error}`);
      } else {
        toast.info('Restore cancelled');
      }
    } catch (error) {
      toast.error('Failed to restore database');
    }
    setIsRestoring(false);
  };

  // Only admin can access backup page
  if (user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="p-8 text-center">
          <p className="text-slate-500">You don&apos;t have permission to access backup.</p>
          <p className="text-sm text-slate-400 mt-2">Please contact an administrator.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-0 shadow-lg shadow-slate-200/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-6 h-6 text-blue-600" />
              Backup & Restore
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-slate-600">
              Manage your POS system data. Create backups to protect your data or restore from a previous backup.
            </p>

            {/* Backup Section */}
            <div className="bg-blue-50 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Download className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-800">Backup Database</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Export your entire database to a JSON file. This includes all users, products, transactions, and settings.
                  </p>
                  <Button
                    onClick={handleBackup}
                    disabled={isBackingUp}
                    className="mt-4 bg-blue-600 hover:bg-blue-700"
                  >
                    {isBackingUp ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Backing up...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Create Backup
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Restore Section */}
            <div className="bg-amber-50 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Upload className="w-6 h-6 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-800">Restore Database</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Import data from a previous backup file. This will replace all current data.
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <p className="text-xs text-amber-700">
                      Warning: This action cannot be undone.
                    </p>
                  </div>
                  <Button
                    onClick={handleRestore}
                    disabled={isRestoring}
                    variant="outline"
                    className="mt-4 border-amber-300 text-amber-700 hover:bg-amber-100"
                  >
                    {isRestoring ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Restoring...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Restore from Backup
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="bg-slate-50 rounded-xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-slate-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">Data Storage</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Your data is stored locally in a JSON file. The database file is located in your user data directory and persists between app restarts.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
