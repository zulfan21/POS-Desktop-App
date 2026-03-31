import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Shield,
  UserCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import type { User as UserType } from '@/types';
import { toast } from 'sonner';

interface UserFormData {
  id?: number;
  name: string;
  username: string;
  password: string;
  role: 'admin' | 'cashier';
}

const initialFormData: UserFormData = {
  name: '',
  username: '',
  password: '',
  role: 'cashier',
};

export function UsersPage() {
  const { users, addUser, updateUser, deleteUser } = useData();
  const { user: currentUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UserFormData>(initialFormData);

  const handleSubmit = async () => {
    if (!formData.name || !formData.username) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!isEditing && !formData.password) {
      toast.error('Password is required for new users');
      return;
    }

    const userData = {
      id: formData.id || Date.now(),
      name: formData.name,
      username: formData.username,
      password: formData.password,
      role: formData.role,
    };

    try {
      if (isEditing && formData.id) {
        const result = await window.electronAPI.db.updateUser(userData);
        updateUser(result);
        toast.success('User updated successfully');
      } else {
        const result = await window.electronAPI.db.addUser(userData);
        addUser(result);
        toast.success('User added successfully');
      }
      setIsModalOpen(false);
      setFormData(initialFormData);
    } catch (error) {
      toast.error('Failed to save user');
    }
  };

  const handleEdit = (user: UserType) => {
    setFormData({
      id: user.id,
      name: user.name,
      username: user.username,
      password: '',
      role: user.role,
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (userId: number) => {
    // Prevent deleting yourself
    if (userId === currentUser?.id) {
      toast.error('Cannot delete your own account');
      return;
    }

    // Prevent deleting the last admin
    const user = users.find(u => u.id === userId);
    if (user?.role === 'admin') {
      const adminCount = users.filter(u => u.role === 'admin').length;
      if (adminCount <= 1) {
        toast.error('Cannot delete the last admin user');
        return;
      }
    }

    if (confirm('Are you sure you want to delete this user?')) {
      try {
        await window.electronAPI.db.deleteUser(userId);
        deleteUser(userId);
        toast.success('User deleted successfully');
      } catch (error) {
        toast.error('Failed to delete user');
      }
    }
  };

  // Only admin can access users page
  if (currentUser?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="p-8 text-center">
          <p className="text-slate-500">You don&apos;t have permission to manage users.</p>
          <p className="text-sm text-slate-400 mt-2">Please contact an administrator.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">User Management</h2>
          <p className="text-sm text-slate-500">Manage users and their roles</p>
        </div>
        <Button
          onClick={() => {
            setIsEditing(false);
            setFormData(initialFormData);
            setIsModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {users.map((user) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        user.role === 'admin' ? 'bg-blue-100' : 'bg-slate-100'
                      }`}>
                        {user.role === 'admin' ? (
                          <Shield className="w-7 h-7 text-blue-600" />
                        ) : (
                          <UserCheck className="w-7 h-7 text-slate-500" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-800">{user.name}</h3>
                        <p className="text-sm text-slate-500">@{user.username}</p>
                        <Badge 
                          variant={user.role === 'admin' ? 'default' : 'secondary'}
                          className="mt-2 capitalize"
                        >
                          {user.role}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleEdit(user)}
                        className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center hover:bg-slate-200"
                      >
                        <Edit2 className="w-4 h-4 text-slate-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit User' : 'Add New User'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Full Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter full name"
              />
            </div>
            <div>
              <Label>Username *</Label>
              <Input
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="Enter username"
              />
            </div>
            <div>
              <Label>Password {isEditing && '(leave blank to keep current)'}</Label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={isEditing ? 'Enter new password (optional)' : 'Enter password'}
              />
            </div>
            <div>
              <Label>Role</Label>
              <Select
                value={formData.role}
                onValueChange={(value: 'admin' | 'cashier') => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="cashier">Cashier</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-sm text-slate-600">
                <span className="font-medium">Role Permissions:</span>
              </p>
              <ul className="text-sm text-slate-500 mt-2 space-y-1">
                {formData.role === 'admin' ? (
                  <>
                    <li>• Full access to all features</li>
                    <li>• Manage products and users</li>
                    <li>• View reports and settings</li>
                    <li>• Backup & restore data</li>
                  </>
                ) : (
                  <>
                    <li>• Access Dashboard and POS only</li>
                    <li>• Create transactions</li>
                    <li>• Cannot access reports</li>
                    <li>• Cannot manage products/users</li>
                  </>
                )}
              </ul>
            </div>
            <Button onClick={handleSubmit} className="w-full bg-blue-600 hover:bg-blue-700">
              {isEditing ? 'Update User' : 'Add User'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
