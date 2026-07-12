import React from 'react';
import { Link } from 'react-router-dom';

export const AdminDashboard = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-3xl font-black tracking-tight text-white">System Administration</h1>
        <p className="text-sm text-slate-400 mt-1">Overview of organization assets, issues, and system health.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-950/40 border border-slate-800/80 p-6 rounded-xl">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Total Equipment</span>
          <span className="text-3xl font-black text-white mt-1 block">128</span>
        </div>
        <div className="bg-slate-950/40 border border-slate-800/80 p-6 rounded-xl">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Active Incidents</span>
          <span className="text-3xl font-black text-amber-500 mt-1 block">14</span>
        </div>
        <div className="bg-slate-950/40 border border-slate-800/80 p-6 rounded-xl">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Total Maintenances</span>
          <span className="text-3xl font-black text-indigo-400 mt-1 block">412</span>
        </div>
        <div className="bg-slate-950/40 border border-slate-800/80 p-6 rounded-xl">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Active Technicians</span>
          <span className="text-3xl font-black text-emerald-400 mt-1 block">8</span>
        </div>
      </div>

      <div className="bg-slate-950/40 border border-slate-800/80 p-6 rounded-xl">
        <h3 className="font-bold text-base text-slate-200 mb-2">Administrative Actions</h3>
        <p className="text-sm text-slate-400 mb-4">Use the sidebar navigation to register new machinery assets, audit repair history logs, and manage service tickets.</p>
        <div className="flex gap-4">
          <Link to="/assets" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors">Manage Assets</Link>
          <Link to="/issues" className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold border border-slate-750 transition-colors">Review Incidents</Link>
        </div>
      </div>
    </div>
  );
};

export const TechDashboard = () => {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-3xl font-black tracking-tight text-white">Technician Portal</h1>
        <p className="text-sm text-slate-400 mt-1">Review assigned assets, submit work history evidence, and update task queues.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-950/40 border border-slate-800/80 p-6 rounded-xl">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">My Assigned Assets</span>
          <span className="text-3xl font-black text-white mt-1 block">5</span>
        </div>
        <div className="bg-slate-950/40 border border-slate-800/80 p-6 rounded-xl">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Assigned Tickets</span>
          <span className="text-3xl font-black text-indigo-400 mt-1 block">2</span>
        </div>
        <div className="bg-slate-950/40 border border-slate-800/80 p-6 rounded-xl">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Completed Repairs</span>
          <span className="text-3xl font-black text-emerald-400 mt-1 block">18</span>
        </div>
      </div>

      <div className="bg-slate-950/40 border border-slate-800/80 p-6 rounded-xl">
        <h3 className="font-bold text-base text-slate-200 mb-2">My Service Tickets Queue</h3>
        <p className="text-sm text-slate-400">Navigate to the Issues section to see active tickets assigned to you, report repair completion, list parts used, and upload repair logs.</p>
      </div>
    </div>
  );
};

export const Unauthorized = () => {
  return (
    <div className="min-h-[60vh] flex flex-col justify-center items-center font-sans">
      <div className="text-center max-w-md">
        <div className="text-5xl mb-4">🚫</div>
        <h1 className="text-2xl font-black text-white">Access Denied</h1>
        <p className="text-sm text-slate-400 mt-2">You do not have the required permissions to view this dashboard page. Please consult your administrator if you believe this is an error.</p>
        <Link to="/" className="inline-block mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors">
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
};
