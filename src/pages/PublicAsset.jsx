import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';
import ReportIssueForm from '../components/ReportIssueForm';

const PublicAsset = () => {
  const { code } = useParams();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  const fetchPublicAsset = useCallback(async () => {
    try {
      const response = await api.get(`/public/assets/${code}`);
      setAsset(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Asset not found or unable to fetch details.');
    }
  }, [code]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchPublicAsset();
      setLoading(false);
    };
    init();
  }, [fetchPublicAsset]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Operational':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'IssueReported':
      case 'UnderInspection':
      case 'UnderMaintenance':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'OutOfService':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'Retired':
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
      default:
        return 'bg-slate-600/10 text-slate-400 border border-slate-600/20';
    }
  };

  const getStatusLabel = (status) => {
    return status ? status.replace(/([A-Z])/g, ' $1').trim() : '';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex justify-center items-center font-sans">
        <div className="h-8 w-8 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (error || !asset) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-center items-center px-4 font-sans">
        <div className="w-full max-w-md bg-slate-950 border border-slate-800 rounded-xl p-8 text-center shadow-xl">
          <span className="text-4xl block mb-3">⚠️</span>
          <h1 className="text-xl font-bold text-white mb-2">Asset Lookup Failed</h1>
          <p className="text-sm text-slate-400 mb-6">{error || 'Asset not found.'}</p>
          <p className="text-xs text-slate-600">Please scan a valid asset QR tag or check the asset code.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center py-16 px-4 font-sans">
      <div className="w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-xl p-8 shadow-xl shadow-slate-950/50 space-y-8 animate-fade-in">
        
        {/* Brand Banner */}
        <div className="flex justify-between items-center border-b border-slate-850 pb-5">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-600/10">
              M
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight block text-white">MaintainIQ</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Public Asset Registry</span>
            </div>
          </div>
          
          {/* Report Issue CTA Button (Only if not retired) */}
          {!asset.isRetired && (
            <button
              onClick={() => setShowReportModal(true)}
              className="px-4 py-2 bg-red-650 hover:bg-red-550 border border-red-900/30 hover:border-red-900/40 text-white font-bold rounded-lg text-xs tracking-wider transition-all shadow-md shadow-red-950/20 cursor-pointer"
            >
              ⚠️ Report Issue
            </button>
          )}
        </div>

        {/* Core Asset Overview */}
        <div className="space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-black text-white">{asset.name}</h1>
              <p className="text-sm text-slate-400 font-mono mt-0.5">{asset.code}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide ${getStatusBadge(asset.status)}`}>
              {getStatusLabel(asset.status)}
            </span>
          </div>

          {asset.isRetired && (
            <div className="bg-slate-900 border border-slate-800 text-slate-450 p-3 rounded-lg text-xs font-semibold">
              ℹ This asset is officially **Retired** and out of service.
            </div>
          )}
        </div>

        {/* Asset Details Grid */}
        <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Category</span>
            <span className="text-slate-200 mt-1 block font-semibold">{asset.category}</span>
          </div>
          <div>
            <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Location</span>
            <span className="text-slate-200 mt-1 block font-semibold">{asset.location}</span>
          </div>
          <div>
            <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Condition</span>
            <span className="text-slate-200 mt-1 block font-semibold">{asset.condition}</span>
          </div>
          <div>
            <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Last Serviced</span>
            <span className="text-slate-300 mt-1 block font-mono">
              {asset.lastServiceDate ? new Date(asset.lastServiceDate).toLocaleDateString() : 'N/A'}
            </span>
          </div>
        </div>

        {/* History Timeline */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Recent Asset History</h3>
          
          {asset.histories && asset.histories.length > 0 ? (
            <div className="relative border-l border-slate-800 ml-4 space-y-4">
              {asset.histories.map((log, index) => (
                <div key={index} className="relative pl-6">
                  <div className="absolute h-2.5 w-2.5 bg-indigo-500 rounded-full -left-[5px] top-1 border border-slate-950"></div>
                  <div className="text-xs">
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-slate-300">{log.action}</span>
                      <span className="text-[10px] text-slate-500 font-mono">{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">No public history recorded.</p>
          )}
        </div>

        {/* Footer */}
        <footer className="text-center text-[10px] text-slate-800 border-t border-slate-800 pt-5">
          This is a public document powered by MaintainIQ.
        </footer>
      </div>

      {/* Report Issue Form Modal */}
      {showReportModal && (
        <ReportIssueForm
          assetCode={asset.code}
          onClose={() => setShowReportModal(false)}
          onSuccess={fetchPublicAsset}
        />
      )}
    </div>
  );
};

export default PublicAsset;
