import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

const TechnicianDashboard = () => {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        setLoading(true);
        const response = await api.get('/issues');
        setIssues(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch assigned issues.');
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, []);

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-500/15 text-red-400 border border-red-500/30 animate-pulse font-extrabold shadow-sm shadow-red-950/40';
      case 'High':
        return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
      case 'Medium':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'Low':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      default:
        return 'bg-slate-600/10 text-slate-400 border border-slate-600/20';
    }
  };

  const getStatusLabel = (status) => {
    return status.replace(/([A-Z])/g, ' $1').trim();
  };

  const filteredIssues = statusFilter
    ? issues.filter((iss) => iss.status === statusFilter)
    : issues;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-5 animate-fade-in">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">Technician Portal</h1>
          <p className="text-sm text-slate-400 mt-1">Manage assigned equipment incidents, perform inspections, and upload work evidence.</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-xs font-bold text-slate-350 focus:outline-none focus:border-indigo-500 cursor-pointer"
        >
          <option value="">All Assigned Issues</option>
          <option value="Assigned">Assigned</option>
          <option value="InspectionStarted">Inspection Started</option>
          <option value="MaintenanceInProgress">Maintenance In Progress</option>
          <option value="WaitingForParts">Waiting For Parts</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {loading ? (
        // Loading Cards Skeleton
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-44 bg-slate-950/20 border border-slate-850 rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-950/20 border border-red-900/50 text-red-400 p-4 rounded-xl text-sm animate-fade-in">
          {error}
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="bg-slate-950/30 border border-slate-800/60 rounded-xl p-12 text-center text-slate-500 animate-fade-in">
          <span className="text-4xl block mb-3">🛠️</span>
          <p className="text-sm font-semibold text-slate-400">No issues assigned matching status filter.</p>
        </div>
      ) : (
        // Issues list layout
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          {filteredIssues.map((issue) => (
            <div
              key={issue.id}
              onClick={() => navigate(`/technician/issues/${issue.id}`)}
              className={`bg-slate-950/40 border hover:border-slate-700 rounded-xl p-6 flex flex-col justify-between space-y-4 hover:bg-slate-900/30 cursor-pointer transition-all shadow-md hover:shadow-lg ${
                issue.priority === 'Critical' ? 'border-red-900/30 shadow-md shadow-red-955/10' : 'border-slate-800/80'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-indigo-400 font-mono tracking-wider">{issue.issueNumber}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getPriorityBadge(issue.priority)}`}>
                    {issue.priority}
                  </span>
                </div>
                <h3 className="font-extrabold text-white text-base leading-snug">{issue.title}</h3>
                <p className="text-xs text-slate-400 font-medium">
                  Asset: <span className="text-slate-300 font-semibold">{issue.asset?.name}</span> <span className="font-mono text-slate-500">({issue.asset?.code})</span>
                </p>
              </div>

              <div className="flex justify-between items-center border-t border-slate-900 pt-3 text-xs text-slate-500">
                <span>Location: <span className="text-slate-400 font-medium">{issue.asset?.location}</span></span>
                <span className="bg-slate-900/60 border border-slate-850 px-2 py-0.5 rounded text-slate-350 font-bold uppercase tracking-wide">
                  {getStatusLabel(issue.status)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TechnicianDashboard;
