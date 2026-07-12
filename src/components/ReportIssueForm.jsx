import React, { useState, useEffect } from 'react';
import api from '../api/client';

const ReportIssueForm = ({ assetCode, onClose, onSuccess }) => {
  // Step flow: 'triage' (complaint text) -> 'details' (form fields) -> 'success' (completed banner)
  const [step, setStep] = useState('triage'); 
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [aiUnavailable, setAiUnavailable] = useState(false);

  // Raw complaint for AI
  const [complaint, setComplaint] = useState('');

  // Form states to submit
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');

  // AI suggestions tracking
  const [aiSuggested, setAiSuggested] = useState(false);
  const [aiSuggestedValues, setAiSuggestedValues] = useState(null); // { title, category, priority }
  const [aiEditedFields, setAiEditedFields] = useState([]);
  
  // Reference information shown to user
  const [possibleCauses, setPossibleCauses] = useState([]);
  const [initialChecks, setInitialChecks] = useState([]);

  // Result state
  const [issueNumber, setIssueNumber] = useState('');

  // Track edits to AI suggested fields
  useEffect(() => {
    if (!aiSuggestedValues) return;
    
    const edited = [];
    if (title !== aiSuggestedValues.title) edited.push('title');
    if (category !== aiSuggestedValues.category) edited.push('category');
    if (priority !== aiSuggestedValues.priority) edited.push('priority');
    
    setAiEditedFields(edited);
  }, [title, category, priority, aiSuggestedValues]);

  const handleGetSuggestion = async (e) => {
    e.preventDefault();
    if (!complaint.trim()) return;

    setLoading(true);
    setError(null);
    setAiUnavailable(false);

    try {
      const response = await api.post('/ai/triage', { assetCode, complaint });
      
      if (response.data.fallback) {
        // AI Fallback case
        setAiUnavailable(true);
        setAiSuggested(false);
        setStep('details');
      } else {
        // AI Success case
        const { title: aiTitle, category: aiCategory, priority: aiPriority, possibleCauses: aiCauses, initialChecks: aiChecks } = response.data;
        
        setTitle(aiTitle || '');
        setCategory(aiCategory || '');
        setPriority(aiPriority || 'Medium');
        setPossibleCauses(aiCauses || []);
        setInitialChecks(aiChecks || []);
        setAiSuggested(true);
        setAiSuggestedValues({
          title: aiTitle || '',
          category: aiCategory || '',
          priority: aiPriority || 'Medium',
        });
        
        setStep('details');
      }
    } catch (err) {
      // Degrade gracefully on failed API call
      console.error('[AI Triage API Failed]:', err);
      setAiUnavailable(true);
      setAiSuggested(false);
      setStep('details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitIssue = async (e) => {
    e.preventDefault();
    if (!reporterName.trim() || !description.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      assetCode,
      title,
      description,
      category,
      priority,
      reporterName,
      aiSuggested,
      aiEditedFields,
    };

    try {
      const response = await api.post('/public/issues', payload);
      const createdIssue = response.data.issue;
      setIssueNumber(createdIssue.issueNumber);
      setStep('success');
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit issue report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-955/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-xl w-full p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto animate-fade-in">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h2 className="text-lg font-bold text-white">Report Machinery Issue</h2>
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

        {/* Step 1: AI Triage Input */}
        {step === 'triage' && (
          <form onSubmit={handleGetSuggestion} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">What is the issue? (Describe the complaint)</label>
              <textarea
                required
                rows={4}
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-700 focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="e.g. The basement pump is making a high-pitched grinding sound and water pressure is dropping."
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setAiSuggested(false);
                  setStep('details');
                }}
                className="text-xs text-indigo-400 hover:text-indigo-350 font-semibold cursor-pointer transition-colors"
              >
                Skip AI & Fill Manually
              </button>
              <button
                type="submit"
                disabled={loading || !complaint.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs tracking-wider shadow-lg shadow-indigo-600/10 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Consulting AI...' : 'Get AI Suggestion'}
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Form Details Entry */}
        {step === 'details' && (
          <form onSubmit={handleSubmitIssue} className="space-y-4">
            {aiUnavailable && (
              <div className="bg-amber-955/20 border border-amber-900/30 text-amber-400 p-3 rounded-lg text-xs font-semibold">
                ℹ️ AI suggestion unavailable — please fill in details manually.
              </div>
            )}

            {aiSuggested && (
              <div className="bg-indigo-950/20 border border-indigo-900/30 text-indigo-400 p-3 rounded-lg text-xs font-semibold">
                ✨ Suggested details generated by Gemini. You can review and adjust them below.
              </div>
            )}

            {/* Editable AI Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Issue Summary Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="e.g. Pump grinding sound"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Category</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="e.g. Plumbing, HVAC"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            {/* Reference causes & checks if AI suggestion was used */}
            {aiSuggested && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/40 p-4 rounded-lg border border-slate-850 text-xs">
                <div>
                  <span className="font-bold text-indigo-400 block mb-1">Possible Causes:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-400">
                    {possibleCauses.map((cause, idx) => (
                      <li key={idx}>{cause}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="font-bold text-emerald-400 block mb-1">Initial Safety Checks:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-400">
                    {initialChecks.map((check, idx) => (
                      <li key={idx}>{check}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Reporter and Description */}
            <div className="space-y-4 pt-2 border-t border-slate-850">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Your Name (Reporter)</label>
                <input
                  type="text"
                  required
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="Jane Smith"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Final Description & Symptoms</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-100 placeholder-slate-700 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="Detail any specifics that maintenance technicians should know."
                />
              </div>
            </div>

            {/* Submit Action buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-850">
              <button
                type="button"
                onClick={() => setStep('triage')}
                className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs tracking-wider shadow-lg shadow-indigo-600/10 transition-all cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Issue'}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Success Banner */}
        {step === 'success' && (
          <div className="text-center py-6 space-y-4 animate-fade-in">
            <span className="text-5xl block">🎉</span>
            <h3 className="text-xl font-bold text-white">Issue Filed Successfully</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              Your report has been received. The ticket reference number is:
            </p>
            <div className="bg-slate-950/60 border border-slate-800 inline-block px-6 py-2.5 rounded-lg text-lg font-black text-indigo-400 font-mono tracking-wider">
              {issueNumber}
            </div>
            <p className="text-xs text-slate-500 pt-2">
              Our engineering staff has been alerted and will update the asset status timeline once resolved.
            </p>
            <button
              onClick={onClose}
              className="mt-6 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs tracking-wider transition-colors cursor-pointer shadow-lg shadow-indigo-600/10"
            >
              Close Window
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportIssueForm;
