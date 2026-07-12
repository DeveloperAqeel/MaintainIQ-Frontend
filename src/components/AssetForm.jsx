import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';

const AssetForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    category: '',
    location: '',
    condition: '',
    status: 'Operational',
    assignedTechId: '',
    lastServiceDate: '',
    nextServiceDate: '',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  // Fetch asset details if edit mode
  useEffect(() => {
    if (!isEdit) return;
    const fetchAsset = async () => {
      try {
        setFetching(true);
        const response = await api.get(`/assets/${id}`);
        const asset = response.data.asset;
        
        // Format ISO dates to YYYY-MM-DD for input[type="date"]
        const formatDate = (isoStr) => {
          if (!isoStr) return '';
          return new Date(isoStr).toISOString().split('T')[0];
        };

        setFormData({
          code: asset.code || '',
          name: asset.name || '',
          category: asset.category || '',
          location: asset.location || '',
          condition: asset.condition || '',
          status: asset.status || 'Operational',
          assignedTechId: asset.assignedTechId || '',
          lastServiceDate: formatDate(asset.lastServiceDate),
          nextServiceDate: formatDate(asset.nextServiceDate),
        });
      } catch (err) {
        setGeneralError(err.response?.data?.message || 'Failed to retrieve asset details.');
      } finally {
        setFetching(false);
      }
    };
    fetchAsset();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear errors inline when typing
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFieldErrors({});
    setGeneralError(null);

    // Prepare dates: if empty, send null. If present, convert to ISOString
    const payload = {
      ...formData,
      assignedTechId: formData.assignedTechId || null,
      lastServiceDate: formData.lastServiceDate ? new Date(formData.lastServiceDate).toISOString() : null,
      nextServiceDate: formData.nextServiceDate ? new Date(formData.nextServiceDate).toISOString() : null,
    };

    try {
      let response;
      if (isEdit) {
        // Exclude code on update as backend prevents modification
        const { code, ...updatePayload } = payload;
        response = await api.put(`/assets/${id}`, updatePayload);
      } else {
        response = await api.post('/assets', payload);
      }

      const savedAsset = response.data.asset;
      navigate(`/admin/assets/${savedAsset.id}`);
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 409) {
        // Duplicate code error
        setFieldErrors((prev) => ({
          ...prev,
          code: 'This asset code already exists',
        }));
      } else if (status === 400 && data.errors) {
        // Zod validation errors
        const newFieldErrors = {};
        data.errors.forEach((zodError) => {
          const path = zodError.path[0];
          newFieldErrors[path] = zodError.message;
        });
        setFieldErrors(newFieldErrors);
      } else {
        setGeneralError(data?.message || 'Failed to save asset details.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="h-64 flex justify-center items-center">
        <div className="h-8 w-8 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5 animate-fade-in">
        <h1 className="text-3xl font-black tracking-tight text-white">{isEdit ? 'Edit Asset' : 'Register New Asset'}</h1>
        <p className="text-sm text-slate-400 mt-1">Specify equipment parameters, location placement, and service calendars.</p>
      </div>

      {generalError && (
        <div className="bg-red-950/20 border border-red-900/50 text-red-400 p-4 rounded-xl text-sm animate-fade-in">
          {generalError}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-slate-950/40 border border-slate-800/80 p-8 rounded-xl space-y-6 animate-fade-in">
        
        {/* Name and Code */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Asset Code</label>
            <input
              type="text"
              name="code"
              disabled={isEdit}
              value={formData.code}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="e.g. AST-AC-001"
              required
            />
            {fieldErrors.code && (
              <p className="text-red-400 text-[11px] mt-1 font-semibold">{fieldErrors.code}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Asset Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="e.g. Central Air Conditioner"
              required
            />
            {fieldErrors.name && (
              <p className="text-red-400 text-[11px] mt-1 font-semibold">{fieldErrors.name}</p>
            )}
          </div>
        </div>

        {/* Category and Location */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Category</label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="e.g. HVAC, Electronics"
              required
            />
            {fieldErrors.category && (
              <p className="text-red-400 text-[11px] mt-1 font-semibold">{fieldErrors.category}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Location</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="e.g. 2nd Floor Server Room"
              required
            />
            {fieldErrors.location && (
              <p className="text-red-400 text-[11px] mt-1 font-semibold">{fieldErrors.location}</p>
            )}
          </div>
        </div>

        {/* Condition and Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Condition</label>
            <input
              type="text"
              name="condition"
              value={formData.condition}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
              placeholder="e.g. Excellent, Good, Fair, Damaged"
              required
            />
            {fieldErrors.condition && (
              <p className="text-red-400 text-[11px] mt-1 font-semibold">{fieldErrors.condition}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
            >
              <option value="Operational">Operational</option>
              <option value="IssueReported">Issue Reported</option>
              <option value="UnderInspection">Under Inspection</option>
              <option value="UnderMaintenance">Under Maintenance</option>
              <option value="OutOfService">Out Of Service</option>
              <option value="Retired">Retired</option>
            </select>
          </div>
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Last Service Date</label>
            <input
              type="date"
              name="lastServiceDate"
              value={formData.lastServiceDate}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Next Service Date</label>
            <input
              type="date"
              name="nextServiceDate"
              value={formData.nextServiceDate}
              onChange={handleChange}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        {/* Assigned Tech ID */}
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Assigned Technician User ID (Optional)</label>
          <input
            type="text"
            name="assignedTechId"
            value={formData.assignedTechId}
            onChange={handleChange}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
            placeholder="e.g. 771caa48-03e0-41f0-a3dc-bf8d30d741e9"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-4 border-t border-slate-800 pt-6">
          <button
            type="button"
            onClick={() => navigate(isEdit ? `/admin/assets/${id}` : '/admin/assets')}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-350 font-semibold rounded-lg text-xs border border-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs tracking-wider shadow-lg shadow-indigo-600/10 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Asset'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AssetForm;
