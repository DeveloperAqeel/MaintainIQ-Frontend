import React, { useEffect, useState } from 'react';
import api from '../api/client';

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        const response = await api.get('/dashboard/summary');
        setSummary(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to retrieve dashboard summaries.');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const formatRelativeTime = (dateString) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-slate-950/20 border border-slate-850 rounded-xl"></div>
          ))}
        </div>
        <div className="h-64 bg-slate-950/20 border border-slate-850 rounded-xl"></div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="bg-red-955/20 border border-red-900/50 text-red-400 p-4 rounded-xl text-sm">
        {error || 'Dashboard metrics unavailable.'}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-3xl font-black tracking-tight text-white font-sans">Organization Command Center</h1>
        <p className="text-sm text-slate-400 mt-1">Real-time aggregate equipment operations, alerts, and repair workflows.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Open Issues */}
        <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-6 flex flex-col justify-between hover:border-slate-700 transition-colors shadow-md">
          <span className="text-xs font-bold text-slate-550 uppercase tracking-wider">Open Incidents</span>
          <span className="text-4xl font-black text-white mt-2 block font-mono">{summary.openIssues}</span>
        </div>

        {/* Critical Issues */}
        <div className="bg-slate-950/40 border border-red-950/60 rounded-xl p-6 flex flex-col justify-between hover:border-red-900/40 transition-colors shadow-md shadow-red-955/5">
          <span className="text-xs font-bold text-red-400/90 uppercase tracking-wider">Critical Alerts</span>
          <span className="text-4xl font-black text-red-450 mt-2 block font-mono animate-pulse">{summary.criticalIssues}</span>
        </div>

        {/* Under Maintenance */}
        <div className="bg-slate-950/40 border border-indigo-950/60 rounded-xl p-6 flex flex-col justify-between hover:border-indigo-900/40 transition-colors shadow-md">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Under Triage</span>
          <span className="text-4xl font-black text-indigo-400 mt-2 block font-mono">{summary.assetsUnderMaintenance}</span>
        </div>

        {/* Overdue Service */}
        <div className="bg-slate-955/40 border border-amber-955/60 rounded-xl p-6 flex flex-col justify-between hover:border-amber-900/40 transition-colors shadow-md shadow-amber-955/5">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Overdue Service</span>
          <span className="text-4xl font-black text-amber-450 mt-2 block font-mono">{summary.overdueForService}</span>
        </div>

      </div>

      {/* Recent Activity */}
      <div className="bg-slate-955/30 border border-slate-800/80 rounded-xl p-6 space-y-6 shadow-lg">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-850 pb-2">Recent Operations Activity</h2>
        
        {summary.recentActivity && summary.recentActivity.length > 0 ? (
          <div className="divide-y divide-slate-850">
            {summary.recentActivity.map((activity) => (
              <div key={activity.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 group">
                <div className="space-y-1">
                  <p className="text-sm text-slate-200 font-semibold leading-tight group-hover:text-white transition-colors">{activity.action}</p>
                  <div className="flex items-center space-x-2 text-xs text-slate-500">
                    <span>By: <span className="text-slate-400">{activity.actor}</span></span>
                    {activity.asset && (
                      <>
                        <span>•</span>
                        <span>Asset: <span className="text-slate-450 font-semibold">{activity.asset.name}</span> <span className="font-mono text-slate-550">({activity.asset.code})</span></span>
                      </>
                    )}
                  </div>
                </div>
                <span className="text-xs text-slate-550 font-medium whitespace-nowrap">{formatRelativeTime(activity.timestamp)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-550 italic text-center py-4">No recent activities logged in this organization.</p>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
