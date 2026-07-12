import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import HistoryTimeline from '../components/HistoryTimeline';

const AssetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [asset, setAsset] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchAsset = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/assets/${id}`);
        setAsset(response.data.asset);
        setQrCode(response.data.qrCode);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to retrieve asset details.');
      } finally {
        setLoading(false);
      }
    };
    fetchAsset();
  }, [id]);

  const handleDownloadQR = () => {
    if (!qrCode) return;
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = `QR_${asset.code}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getPublicUrl = () => {
    if (!asset) return '';
    return `${window.location.origin}/public/asset/${asset.code}`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getPublicUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Operational':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'IssueReported':
        return 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse';
      case 'UnderInspection':
        return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
      case 'UnderMaintenance':
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'OutOfService':
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'Retired':
        return 'bg-slate-600/10 text-slate-400 border border-slate-600/20';
      default:
        return 'bg-slate-600/10 text-slate-400 border border-slate-600/20';
    }
  };

  const getConditionColor = (cond) => {
    switch (cond) {
      case 'Good':
        return 'text-emerald-450';
      case 'Fair':
        return 'text-amber-450';
      case 'Poor':
        return 'text-red-450';
      default:
        return 'text-slate-400';
    }
  };

  if (loading) {
    return (
      <div className="h-64 flex justify-center items-center">
        <div className="h-8 w-8 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (error || !asset) {
    return (
      <div className="bg-red-955/20 border border-red-900/50 text-red-400 p-4 rounded-xl text-sm">
        {error || 'Asset details not found.'}
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-fade-in">
      {/* Header breadcrumb */}
      <div className="border-b border-slate-800 pb-5">
        <Link to="/admin/assets" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold tracking-wide transition-colors">&larr; Back to Assets</Link>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-3 gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">{asset.name}</h1>
            <p className="text-sm text-slate-400 mt-1">Code: <span className="font-mono text-slate-300 font-bold">{asset.code}</span></p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate(`/admin/assets/${id}/edit`)}
              className="px-4 py-2 bg-slate-900 border border-slate-805 hover:bg-slate-850 text-slate-200 font-bold rounded-lg text-xs tracking-wider transition-colors cursor-pointer"
            >
              Edit Asset
            </button>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusBadge(asset.status)}`}>
              {asset.status.replace(/([A-Z])/g, ' $1').trim()}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Side: Metadata Card */}
        <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-6 space-y-6 md:col-span-2">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-855 pb-2">Asset Details</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <span className="block text-slate-500 font-bold uppercase tracking-wider text-xs">Category Category</span>
              <span className="text-slate-250 font-semibold mt-1 block">{asset.category}</span>
            </div>
            <div>
              <span className="block text-slate-500 font-bold uppercase tracking-wider text-xs">Placement Location</span>
              <span className="text-slate-250 font-semibold mt-1 block">{asset.location}</span>
            </div>
            <div>
              <span className="block text-slate-500 font-bold uppercase tracking-wider text-xs">Condition Status</span>
              <span className={`font-black mt-1 block ${getConditionColor(asset.condition)}`}>{asset.condition}</span>
            </div>
            <div>
              <span className="block text-slate-500 font-bold uppercase tracking-wider text-xs">Assigned Technician</span>
              <span className="text-slate-250 font-semibold mt-1 block">
                {asset.assignedTech ? (
                  <span>{asset.assignedTech.name} <span className="text-xs font-medium text-slate-500">({asset.assignedTech.email})</span></span>
                ) : (
                  <span className="text-slate-600 italic">None</span>
                )}
              </span>
            </div>
            <div>
              <span className="block text-slate-500 font-bold uppercase tracking-wider text-xs">Last Service Date</span>
              <span className="text-slate-300 mt-1 block font-medium">
                {asset.lastServiceDate ? new Date(asset.lastServiceDate).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div>
              <span className="block text-slate-500 font-bold uppercase tracking-wider text-xs">Next Service Target</span>
              <span className="text-slate-300 mt-1 block font-medium">
                {asset.nextServiceDate ? new Date(asset.nextServiceDate).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: QR Code Panel */}
        <div className="bg-slate-955/40 border border-slate-805/80 rounded-xl p-6 flex flex-col justify-between items-center text-center space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Asset QR Tag Identification</h3>
            <p className="text-[10px] text-slate-500">Scan this code using any smartphone to view unauthenticated repair timelines.</p>
          </div>

          {qrCode ? (
            <div className="bg-white p-2.5 rounded-lg shadow-inner">
              <img src={qrCode} alt="Asset QR Code" className="h-36 w-36 object-contain" />
            </div>
          ) : (
            <div className="h-36 w-36 bg-slate-900 rounded-lg flex items-center justify-center text-slate-600 text-xs">Loading QR...</div>
          )}

          <div className="w-full flex flex-col gap-2">
            <button
              onClick={handleDownloadQR}
              disabled={!qrCode}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs tracking-wider transition-colors shadow-md shadow-indigo-600/10 cursor-pointer"
            >
              Download QR Tag
            </button>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                readOnly
                value={getPublicUrl()}
                className="bg-slate-950 border border-slate-850 text-slate-500 text-[10px] font-mono rounded px-2.5 py-1.5 flex-1 select-all outline-none truncate"
              />
              <button
                onClick={handleCopyLink}
                className="px-2.5 py-1.5 bg-slate-900 border border-slate-850 text-indigo-400 font-bold rounded text-xs hover:bg-slate-850 cursor-pointer whitespace-nowrap min-w-[70px] text-center transition-colors"
              >
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* History Timeline */}
      <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-6 space-y-6">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-855 pb-2">Equipment Life Cycle Logs</h3>
        <HistoryTimeline history={asset.histories} />
      </div>
    </div>
  );
};

export default AssetDetail;
