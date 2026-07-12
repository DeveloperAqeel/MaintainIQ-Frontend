import React, { useState } from 'react';
import api from '../api/client';

const MaintenanceForm = ({ issueId, onClose, onSuccess }) => {
  const [findings, setFindings] = useState('');
  const [actionsTaken, setActionsTaken] = useState('');
  const [cost, setCost] = useState('0');
  const [nextServiceDate, setNextServiceDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Parts tag input
  const [partInput, setPartInput] = useState('');
  const [partsUsed, setPartsUsed] = useState([]);

  // File upload evidence state
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const handleAddPart = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = partInput.trim();
      if (val && !partsUsed.includes(val)) {
        setPartsUsed([...partsUsed, val]);
        setPartInput('');
      }
    }
  };

  const handleRemovePart = (partToRemove) => {
    setPartsUsed(partsUsed.filter((p) => p !== partToRemove));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (selectedFiles.length + files.length > 5) {
      setError('You can upload a maximum of 5 evidence files.');
      return;
    }

    const validFiles = files.filter(
      (file) => file.type.startsWith('image/') || file.type.startsWith('video/')
    );

    if (validFiles.length !== files.length) {
      setError('Only image and video files are permitted.');
      return;
    }

    setSelectedFiles((prev) => [...prev, ...validFiles]);

    // Generate previews
    const newPreviews = validFiles.map((file) => ({
      name: file.name,
      type: file.type,
      url: URL.createObjectURL(file),
    }));
    setPreviews((prev) => [...prev, ...newPreviews]);
    setError(null);
  };

  const handleRemoveFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    URL.revokeObjectURL(previews[index].url);
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const parsedCost = parseFloat(cost);
    if (isNaN(parsedCost) || parsedCost < 0) {
      setError('Cost must be a positive number.');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('findings', findings);
    formData.append('actionsTaken', actionsTaken);
    formData.append('cost', parsedCost);
    formData.append('partsUsed', JSON.stringify(partsUsed));
    if (nextServiceDate) {
      formData.append('nextServiceDate', nextServiceDate);
    }

    selectedFiles.forEach((file) => {
      formData.append('files', file);
    });

    try {
      await api.post(`/issues/${issueId}/maintenance`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit maintenance logs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-955/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-xl w-full p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto animate-fade-in">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h2 className="text-lg font-bold text-white">Record Maintenance Repair</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-sm font-semibold transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="bg-red-950/20 border border-red-900/50 text-red-400 p-3 rounded-lg text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Findings */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Findings & Diagnostics</label>
            <textarea
              required
              rows={3}
              value={findings}
              onChange={(e) => setFindings(e.target.value)}
              className="w-full bg-slate-955 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 placeholder-slate-700 focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="Describe findings during inspection/maintenance..."
            />
          </div>

          {/* Actions Taken */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Actions Taken (Repair Details)</label>
            <textarea
              required
              rows={3}
              value={actionsTaken}
              onChange={(e) => setActionsTaken(e.target.value)}
              className="w-full bg-slate-955 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 placeholder-slate-700 focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="Describe actions taken to resolve the issue..."
            />
          </div>

          {/* Parts Used Tag Input */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Parts Used (Type and press Enter)</label>
            <input
              type="text"
              value={partInput}
              onChange={(e) => setPartInput(e.target.value)}
              onKeyDown={handleAddPart}
              className="w-full bg-slate-955 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="e.g. Copper valve, compressor fan"
            />
            {partsUsed.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {partsUsed.map((part) => (
                  <span key={part} className="flex items-center space-x-1.5 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded text-xs font-semibold">
                    <span>{part}</span>
                    <button type="button" onClick={() => handleRemovePart(part)} className="hover:text-red-400 cursor-pointer font-bold">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Cost and nextServiceDate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Material Cost ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full bg-slate-955 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Next Service Date (Optional)</label>
              <input
                type="date"
                value={nextServiceDate}
                onChange={(e) => setNextServiceDate(e.target.value)}
                className="w-full bg-slate-955 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Upload evidence */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Evidence Files (Max 5, Image/Video)</label>
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleFileChange}
              className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-950 file:text-indigo-400 hover:file:bg-slate-850 file:cursor-pointer"
            />
            {previews.length > 0 && (
              <div className="grid grid-cols-5 gap-2 mt-3">
                {previews.map((preview, index) => (
                  <div key={index} className="relative bg-slate-950 border border-slate-800 rounded p-1 flex flex-col justify-between items-center group">
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(index)}
                      className="absolute -top-1.5 -right-1.5 h-4 w-4 bg-red-650 hover:bg-red-550 text-white rounded-full flex items-center justify-center text-[10px] font-bold cursor-pointer shadow-md"
                    >
                      ×
                    </button>
                    {preview.type.startsWith('image/') ? (
                      <img src={preview.url} alt="Evidence thumbnail" className="h-10 w-full object-cover rounded" />
                    ) : (
                      <div className="h-10 w-full bg-slate-900 rounded flex items-center justify-center text-[9px] text-slate-500">
                        🎥 Video
                      </div>
                    )}
                    <span className="text-[8px] text-slate-550 truncate w-full text-center mt-1">{preview.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-850">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs tracking-wider shadow-lg shadow-indigo-600/10 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Record Repair'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MaintenanceForm;
