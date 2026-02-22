import React, { useState } from 'react';
import { IncidentReport } from '../types';
import { AlertTriangle, Save, X } from 'lucide-react';

interface IncidentFormProps {
  onSave: (report: IncidentReport) => void;
  onCancel: () => void;
  reporterName: string;
}

export const IncidentForm: React.FC<IncidentFormProps> = ({ onSave, onCancel, reporterName }) => {
  const [report, setReport] = useState<Partial<IncidentReport>>({
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    severity: 'Low',
    reportedBy: reporterName
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!report.description || !report.location) {
      alert("Please fill in all required fields.");
      return;
    }

    const finalReport: IncidentReport = {
      id: Date.now().toString(),
      date: report.date!,
      time: report.time!,
      location: report.location!,
      description: report.description!,
      immediateAction: report.immediateAction || '',
      witnesses: report.witnesses,
      severity: report.severity as any,
      reportedBy: report.reportedBy!,
      createdAt: Date.now()
    };

    onSave(finalReport);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden border-t-4 border-rose-500">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6 text-rose-600">
          <AlertTriangle size={32} />
          <h2 className="text-2xl font-bold">Incident Report</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date of Incident</label>
              <input 
                type="date" 
                required
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500"
                value={report.date}
                onChange={e => setReport({...report, date: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
              <input 
                type="time" 
                required
                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500"
                value={report.time}
                onChange={e => setReport({...report, time: e.target.value})}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
            <input 
              type="text" 
              required
              placeholder="e.g. Community Park, Kitchen, Transport Vehicle"
              className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500"
              value={report.location || ''}
              onChange={e => setReport({...report, location: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Severity</label>
            <div className="flex gap-4">
              {['Low', 'Medium', 'High', 'Critical'].map(level => (
                <label key={level} className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="severity"
                    value={level}
                    checked={report.severity === level}
                    onChange={e => setReport({...report, severity: e.target.value as any})}
                    className="accent-rose-600"
                  />
                  <span className={`text-sm font-medium ${
                    level === 'Critical' ? 'text-rose-600' : 
                    level === 'High' ? 'text-orange-600' : 'text-slate-700'
                  }`}>{level}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description of Incident</label>
            <textarea 
              required
              rows={4}
              placeholder="Describe exactly what happened, who was involved, and the sequence of events."
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500"
              value={report.description || ''}
              onChange={e => setReport({...report, description: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Immediate Actions Taken</label>
            <textarea 
              required
              rows={3}
              placeholder="First aid provided, called supervisor, separated parties..."
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500"
              value={report.immediateAction || ''}
              onChange={e => setReport({...report, immediateAction: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Witnesses (Name & Contact)</label>
            <input 
              type="text" 
              className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500"
              value={report.witnesses || ''}
              onChange={e => setReport({...report, witnesses: e.target.value})}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button 
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-6 py-2 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700 flex items-center gap-2 shadow-lg shadow-rose-200"
            >
              <Save size={18} /> Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
