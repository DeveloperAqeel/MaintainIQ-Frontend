import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client';
import { ISSUE_TRANSITIONS } from '../utils/transitions';
import MaintenanceForm from '../components/MaintenanceForm';
import HistoryTimeline from '../components/HistoryTimeline';


const IssueDetail = () => {
  const { id } = useParams();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Transition actions
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);

  const fetchIssue = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/issues/${id}`);
      setIssue(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to retrieve issue details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssue();
  }, [id]);

  const handleStatusTransition = async (nextStatus) => {
    setUpdatingStatus(true);
    setError(null);
    try {
      await api.put(`/issues/${id}/status`, { status: nextStatus });
      await fetchIssue();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update issue status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-500/15 text-red-400 border border-red-500/30 font-bold';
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
    return status ? status.replace(/([A-Z])/g, ' $1').trim() : '';
  };

  if (loading) {
    return (
      <div className="h-64 flex justify-center items-center">
        <div className="h-8 w-8 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="bg-red-955/20 border border-red-900/50 text-red-400 p-4 rounded-xl text-sm animate-fade-in">
        {error || 'Issue details not found.'}
      </div>
    );
  }

  // Calculate transitions
  const currentStatus = issue.status;
  const nextStatuses = ISSUE_TRANSITIONS[currentStatus] || [];
  const hasMaintenance = issue.maintenances && issue.maintenances.length > 0;

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-fade-in">
      
      {/* Header breadcrumb */}
      <div className="border-b border-slate-800 pb-5">
        <Link to="/technician/dashboard" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold tracking-wide transition-colors">&larr; Back to Portal</Link>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-3 gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white">{issue.title}</h1>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{issue.issueNumber}</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${getPriorityBadge(issue.priority)}`}>
              {issue.priority}
            </span>
            <span className="bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg text-xs font-bold text-slate-350 uppercase tracking-wide">
              {getStatusLabel(issue.status)}
            </span>
          </div>
        </div>
      </div>

      {/* Description Context */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Issue fields info */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-850 pb-2">Incident Log Description</h3>
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{issue.description}</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-900 text-xs">
              <div>
                <span className="block text-slate-500 font-bold uppercase tracking-wider">Reported By</span>
                <span className="text-slate-300 mt-1 block font-semibold">{issue.reporterName}</span>
              </div>
              <div>
                <span className="block text-slate-500 font-bold uppercase tracking-wider">Issue Category</span>
                <span className="text-slate-300 mt-1 block font-semibold">{issue.category}</span>
              </div>
            </div>
          </div>

          {/* Maintenance Records Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Recorded Maintenance Reports</h3>
              <button
                onClick={() => setShowMaintenanceModal(true)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs tracking-wider transition-all cursor-pointer shadow-md shadow-indigo-600/10"
              >
                + Add Record
              </button>
            </div>

            {issue.maintenances && issue.maintenances.length > 0 ? (
              <div className="space-y-4">
                {issue.maintenances.map((log) => (
                  <div key={log.id} className="bg-slate-955/40 border border-slate-800/85 rounded-xl p-6 space-y-4">
                    <div className="flex justify-between items-start text-xs border-b border-slate-900 pb-2.5">
                      <span className="text-slate-500 font-bold">REPAIR RECORDED</span>
                      <span className="text-slate-400 font-mono">{new Date(log.completedAt).toLocaleDateString()}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="font-bold text-indigo-400 block mb-1">Findings:</span>
                        <p className="text-slate-300">{log.findings}</p>
                      </div>
                      <div>
                        <span className="font-bold text-emerald-400 block mb-1">Actions Taken:</span>
                        <p className="text-slate-300">{log.actionsTaken}</p>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="font-bold text-slate-400 block mb-1">Parts Replaced:</span>
                        {log.partsUsed && log.partsUsed.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {log.partsUsed.map((part, pidx) => (
                              <span key={pidx} className="bg-slate-900 border border-slate-850 px-2 py-0.5 rounded text-[10px] text-slate-400">
                                {part}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-500 italic text-[11px]">No parts utilized.</span>
                        )}
                      </div>
                      <div>
                        <span className="font-bold text-slate-400 block mb-0.5">Total Cost:</span>
                        <span className="text-slate-200 font-bold font-mono text-sm">${log.cost.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Evidence Previews */}
                    {log.evidenceUrls && log.evidenceUrls.length > 0 && (
                      <div className="pt-3 border-t border-slate-900">
                        <span className="font-bold text-slate-400 block text-xs mb-2">Evidence Files:</span>
                        <div className="grid grid-cols-4 gap-3">
                          {log.evidenceUrls.map((url, uidx) => {
                            const isVideo = url.toLowerCase().includes('.mp4') || url.toLowerCase().includes('.mov') || url.toLowerCase().includes('video');
                            return (
                              <div key={uidx} className="bg-slate-950 border border-slate-850 rounded p-1 flex justify-center items-center">
                                {isVideo ? (
                                  <a href={url} target="_blank" rel="noreferrer" className="text-[10px] text-indigo-400 font-semibold hover:underline">🎥 Video Evidence</a>
                                ) : (
                                  <a href={url} target="_blank" rel="noreferrer">
                                    <img src={url} alt="Evidence photo" className="h-14 w-full object-cover rounded hover:opacity-80 transition-opacity" />
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-slate-950/20 border border-slate-850 rounded-xl p-8 text-center text-slate-500 text-xs">
                No maintenance work history recorded yet for this ticket.
              </div>
            )}
          </div>

          {/* History Timeline */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-850 pb-2">Issue History logs</h3>
            <HistoryTimeline history={issue.histories} />
          </div>
        </div>

        {/* Sidebar transitions and Asset Context */}
        <div className="space-y-6">
          {/* Transition panel */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-855 pb-2">Triage Progress Controls</h3>
            
            {nextStatuses.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                {nextStatuses.map((nxtStatus) => {
                  const isResolveButton = nxtStatus === 'Resolved';
                  const resolveDisabled = isResolveButton && !hasMaintenance;
                  return (
                    <div key={nxtStatus} className="space-y-1">
                      <button
                        onClick={() => handleStatusTransition(nxtStatus)}
                        disabled={updatingStatus || resolveDisabled}
                        className="w-full py-2 px-4 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-indigo-400 font-bold rounded-lg text-xs tracking-wider transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed uppercase"
                      >
                        Transition to {getStatusLabel(nxtStatus)}
                      </button>
                      {resolveDisabled && (
                        <p className="text-[10px] text-amber-500 font-medium text-center">
                          ⚠️ Add a maintenance record before resolving
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center">This ticket is in a final state and cannot be transitioned.</p>
            )}
          </div>

          {/* Asset Context */}
          <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-855 pb-2">Asset Location Profile</h3>
            <div className="text-xs space-y-3">
              <div>
                <span className="block text-slate-500 font-bold uppercase tracking-wider">Asset Name</span>
                <span className="text-slate-300 font-bold text-sm block mt-0.5">{issue.asset?.name}</span>
              </div>
              <div>
                <span className="block text-slate-500 font-bold uppercase tracking-wider">Asset Code</span>
                <span className="text-slate-400 font-mono block mt-0.5">{issue.asset?.code}</span>
              </div>
              <div>
                <span className="block text-slate-500 font-bold uppercase tracking-wider">Placement Location</span>
                <span className="text-slate-300 font-semibold block mt-0.5">{issue.asset?.location}</span>
              </div>
              <div>
                <span className="block text-slate-500 font-bold uppercase tracking-wider">Condition Assessment</span>
                <span className="text-slate-350 font-semibold block mt-0.5">{issue.asset?.condition}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Maintenance Form Modal */}
      {showMaintenanceModal && (
        <MaintenanceForm
          issueId={issue.id}
          onClose={() => setShowMaintenanceModal(false)}
          onSuccess={fetchIssue}
        />
      )}
    </div>
  );
};

export default IssueDetail;
