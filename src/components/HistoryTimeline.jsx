import React from 'react';

const HistoryTimeline = ({ history }) => {
  if (!history || history.length === 0) {
    return (
      <div className="text-xs text-slate-500 italic p-4 text-center">
        No timeline activities logged.
      </div>
    );
  }

  return (
    <div className="relative pl-6 border-l border-slate-800 space-y-6 animate-fade-in">
      {history.map((item) => (
        <div key={item.id} className="relative group">
          {/* Timeline Bullet */}
          <div className="absolute -left-[30px] top-1.5 h-3 w-3 rounded-full bg-slate-900 border-2 border-indigo-500 group-hover:border-indigo-400 transition-colors shadow shadow-indigo-950"></div>
          
          {/* Timeline Content */}
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-300 block tracking-wide leading-tight">
              {item.action}
            </span>
            <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-medium">
              <span>By: <span className="text-slate-450">{item.actor}</span></span>
              <span>•</span>
              <span>{new Date(item.timestamp).toLocaleString()}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default HistoryTimeline;
