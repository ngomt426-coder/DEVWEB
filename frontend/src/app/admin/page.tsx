'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';

import { useRouter } from 'next/navigation';
import { Shield, Users, Compass, Eye, ShieldAlert, BarChart3, Trash2, CheckCircle } from 'lucide-react';
import axios from 'axios';

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Basic guard: redirect if not admin
    if (user && user.role !== 'admin') {
      router.push('/');
    } else if (user) {
      fetchAdminData();
    }
  }, [user]);

  const fetchAdminData = async () => {
    setLoading(true);
    const token = localStorage.getItem('tripla_token');
    try {
      const usersRes = await axios.get('/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(usersRes.data);

      const analyticsRes = await axios.get('/api/admin/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error('Failed to load admin dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'traveler' ? 'provider' : 'traveler';
    const token = localStorage.getItem('tripla_token');
    try {
      await axios.put(`/api/admin/users/${userId}/role`, { role: newRole }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(users.map((u) => u._id === userId ? { ...u, role: newRole } : u));
    } catch (err) {
      console.error(err);
    }
  };

  const handleBanUser = async (userId: string) => {
    const confirmBan = confirm('Are you sure you want to change the ban status of this user?');
    if (!confirmBan) return;

    const token = localStorage.getItem('tripla_token');
    try {
      await axios.delete(`/api/admin/users/${userId}/ban`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Action completed successfully.');
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
        <p className="text-xs text-mutedGray mt-2">Loading Admin Console...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-10 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto space-y-8 text-left">
        
        {/* Header Block */}
        <div className="flex items-center space-x-3.5 border-b border-cardBorder pb-5">
          <div className="p-3 bg-accentPurple/10 text-accentPurple rounded-2xl">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold font-display text-textPrimary">Admin Control Center</h1>
            <p className="text-xs text-mutedGray mt-0.5">Manage user status, edit credentials, and track travel platform engagement.</p>
          </div>
        </div>

        {/* Analytics Grid */}
        {analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-cardBg border border-cardBorder p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-mutedGray">Total Explorers</span>
                <p className="text-2xl font-black text-textPrimary">{analytics.usersCount}</p>
              </div>
              <div className="p-2.5 bg-accentPurple/15 text-accentPurple rounded-xl">
                <Users className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-cardBg border border-cardBorder p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-mutedGray">Destinations</span>
                <p className="text-2xl font-black text-textPrimary">{analytics.locationsCount}</p>
              </div>
              <div className="p-2.5 bg-accentPurple/15 text-accentPurple rounded-xl">
                <Compass className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-cardBg border border-cardBorder p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-mutedGray">Travel Reels</span>
                <p className="text-2xl font-black text-textPrimary">{analytics.reelsCount}</p>
              </div>
              <div className="p-2.5 bg-accentPurple/15 text-accentPurple rounded-xl">
                <Eye className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-cardBg border border-cardBorder p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-mutedGray">Visitor Reviews</span>
                <p className="text-2xl font-black text-textPrimary">{analytics.reviewsCount}</p>
              </div>
              <div className="p-2.5 bg-accentPurple/15 text-accentPurple rounded-xl">
                <BarChart3 className="h-5 w-5" />
              </div>
            </div>

          </div>
        )}

        {/* User Management Table */}
        <div className="bg-cardBg border border-cardBorder rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-cardBorder flex items-center justify-between">
            <h3 className="font-bold text-base text-textPrimary font-display">User Accounts & Roles</h3>
            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
              {users.length} registered
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-textPrimary">
              <thead className="bg-slate-50 border-b border-cardBorder text-[10px] font-bold uppercase text-mutedGray tracking-wider">
                <tr>
                  <th className="p-4">Avatar</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cardBorder">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4">
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="h-7 w-7 rounded-full border border-cardBorder"
                      />
                    </td>
                    <td className="p-4 font-bold text-textPrimary">{u.name}</td>
                    <td className="p-4 text-mutedGray font-medium">{u.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                        u.role === 'admin'
                          ? 'bg-red-100 text-red-700'
                          : u.role === 'provider'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-green-600 font-semibold text-[10px]">Active</span>
                      </div>
                    </td>
                    <td className="p-4 text-right space-x-2 shrink-0">
                      <button
                        onClick={() => handleRoleChange(u._id, u.role)}
                        disabled={u.role === 'admin'}
                        className="px-3 py-1.5 bg-white border border-cardBorder text-[10px] font-bold rounded-lg hover:border-accentPurple transition-colors disabled:opacity-50"
                      >
                        {u.role === 'traveler' ? 'Make Provider' : 'Make Traveler'}
                      </button>
                      <button
                        onClick={() => handleBanUser(u._id)}
                        disabled={u.role === 'admin'}
                        className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 text-[10px] font-bold rounded-lg transition-colors disabled:opacity-50"
                      >
                        Suspend
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
