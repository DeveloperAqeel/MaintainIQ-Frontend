import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

const AssetList = () => {
  const navigate = useNavigate();
  const [allCategories, setAllCategories] = useState([]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await api.get('/assets');
        const cats = [...new Set(response.data.map((asset) => asset.category))];
        setAllCategories(cats);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    loadCategories();
  }, []);

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams();
        if (statusFilter) queryParams.append('status', statusFilter);
        if (categoryFilter) queryParams.append('category', categoryFilter);
        const response = await api.get(`/assets?${queryParams.toString()}`);
        setAssets(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to retrieve assets list.');
      } finally {
        setLoading(false);
      }
    };
    fetchAssets();
  }, [statusFilter, categoryFilter]);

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
    return status.replace(/([A-Z])/g, ' $1').trim();
  };

  // Filtered Assets list
  const filteredAssets = assets.filter((asset) => {
    const matchesSearch =
      asset.name.toLowerCase().includes(search.toLowerCase()) ||
      asset.code.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-5 animate-fade-in">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white">Assets</h1>
          <p className="text-sm text-slate-400 mt-1">Register and oversee equipment, locations, service status, and assignments.</p>
        </div>
        <button
          onClick={() => navigate('/admin/assets/new')}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs tracking-wide shadow-lg shadow-indigo-600/10 transition-all cursor-pointer"
        >
          + Add Asset
        </button>
      </div>

      {/* Filters and Search */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/40 border border-slate-800/80 p-4 rounded-xl animate-fade-in">
        <input
          type="text"
          placeholder="Search by code or name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-slate-900 border border-slate-800/80 rounded-lg px-4 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors w-full"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800/80 rounded-lg px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors w-full cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="Operational">Operational</option>
          <option value="IssueReported">Issue Reported</option>
          <option value="UnderInspection">Under Inspection</option>
          <option value="UnderMaintenance">Under Maintenance</option>
          <option value="OutOfService">Out Of Service</option>
          <option value="Retired">Retired</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800/80 rounded-lg px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors w-full cursor-pointer"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Main content states */}
      {loading ? (
        // Loading Skeleton
        <div className="space-y-4">
          <div className="h-10 bg-slate-800/50 rounded-lg animate-pulse"></div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 bg-slate-950/20 border border-slate-850 rounded-lg animate-pulse"></div>
          ))}
        </div>
      ) : error ? (
        // Error State
        <div className="bg-red-950/20 border border-red-900/50 text-red-400 p-4 rounded-xl text-sm">
          {error}
        </div>
      ) : filteredAssets.length === 0 ? (
        // Empty State
        <div className="bg-slate-950/30 border border-slate-800/60 rounded-xl p-12 text-center text-slate-500">
          <span className="text-4xl block mb-3">📦</span>
          <p className="text-sm font-semibold text-slate-400">No assets matching your filters.</p>
        </div>
      ) : (
        // Asset Table View
        <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl overflow-hidden shadow-lg shadow-slate-950/20 animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-950/80">
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Code</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Name</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Category</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Location</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {filteredAssets.map((asset) => (
                  <tr
                    key={asset.id}
                    onClick={() => navigate(`/admin/assets/${asset.id}`)}
                    className="hover:bg-slate-900/50 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-4.5 text-sm font-bold text-indigo-400">{asset.code}</td>
                    <td className="px-6 py-4.5 text-sm font-semibold text-slate-200">{asset.name}</td>
                    <td className="px-6 py-4.5 text-sm text-slate-400">{asset.category}</td>
                    <td className="px-6 py-4.5 text-sm text-slate-400">{asset.location}</td>
                    <td className="px-6 py-4.5 text-sm">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${getStatusBadge(asset.status)}`}>
                        {getStatusLabel(asset.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetList;
