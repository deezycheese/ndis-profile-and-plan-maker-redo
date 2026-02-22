import React, { useState } from 'react';
import { ShiftNote, Goal, ParticipantProfile } from '../types';
import { Save, X, Smile, Meh, Frown, AlertTriangle, Car } from 'lucide-react';

interface ShiftNoteFormProps {
  participant: ParticipantProfile;
  onSave: (note: ShiftNote) => void;
  onCancel: () => void;
}

export const ShiftNoteForm: React.FC<ShiftNoteFormProps> = ({ participant, onSave, onCancel }) => {
  const [note, setNote] = useState<Partial<ShiftNote>>({
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '12:00',
    moodStart: 'neutral',
    moodEnd: 'neutral',
    goalsWorkedOn: [],
    activitiesCompleted: [],
    notes: '',
    kilometers: 0,
    expenses: []
  });

  const [activityInput, setActivityInput] = useState('');

  const handleSave = () => {
    if (!note.date || !note.startTime || !note.endTime) {
      alert("Please fill in date and time.");
      return;
    }

    const completedNote: ShiftNote = {
      id: Date.now().toString(),
      date: note.date!,
      startTime: note.startTime!,
      endTime: note.endTime!,
      moodStart: note.moodStart as any,
      moodEnd: note.moodEnd as any,
      activitiesCompleted: note.activitiesCompleted || [],
      goalsWorkedOn: note.goalsWorkedOn || [],
      notes: note.notes || '',
      expenses: note.expenses || [],
      kilometers: note.kilometers || 0,
      createdAt: Date.now()
    };

    onSave(completedNote);
  };

  const toggleGoal = (goalId: string) => {
    const current = note.goalsWorkedOn || [];
    if (current.includes(goalId)) {
      setNote({ ...note, goalsWorkedOn: current.filter(id => id !== goalId) });
    } else {
      setNote({ ...note, goalsWorkedOn: [...current, goalId] });
    }
  };

  const addActivity = () => {
    if (activityInput.trim()) {
      setNote({ ...note, activitiesCompleted: [...(note.activitiesCompleted || []), activityInput] });
      setActivityInput('');
    }
  };

  const MoodSelector = ({ value, onChange, label }: { value: string, onChange: (v: any) => void, label: string }) => (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <div className="flex gap-2">
        {[
          { v: 'happy', icon: Smile, color: 'text-green-500' },
          { v: 'neutral', icon: Meh, color: 'text-blue-500' },
          { v: 'sad', icon: Frown, color: 'text-slate-500' },
          { v: 'anxious', icon: AlertTriangle, color: 'text-amber-500' },
        ].map(({ v, icon: Icon, color }) => (
          <button
            key={v}
            onClick={() => onChange(v)}
            className={`p-2 rounded-lg border transition-all ${value === v ? `bg-slate-100 ring-2 ring-teal-500 ${color}` : 'bg-white border-slate-200 text-slate-400'}`}
          >
            <Icon size={24} />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden">
      <div className="bg-teal-600 p-4 flex justify-between items-center text-white">
        <h2 className="text-lg font-bold">New Shift Note</h2>
        <button onClick={onCancel}><X size={20} /></button>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Time & Date */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Date</label>
            <input 
              type="date" 
              className="w-full p-2 border rounded-lg"
              value={note.date}
              onChange={e => setNote({...note, date: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Start Time</label>
            <input 
              type="time" 
              className="w-full p-2 border rounded-lg"
              value={note.startTime}
              onChange={e => setNote({...note, startTime: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">End Time</label>
            <input 
              type="time" 
              className="w-full p-2 border rounded-lg"
              value={note.endTime}
              onChange={e => setNote({...note, endTime: e.target.value})}
            />
          </div>
        </div>

        {/* Moods */}
        <div className="grid grid-cols-2 gap-8">
          <MoodSelector value={note.moodStart || 'neutral'} onChange={v => setNote({...note, moodStart: v})} label="Mood at Start" />
          <MoodSelector value={note.moodEnd || 'neutral'} onChange={v => setNote({...note, moodEnd: v})} label="Mood at End" />
        </div>

        {/* Goals */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Goals Worked On</label>
          <div className="flex flex-wrap gap-2">
            {participant.goals.map(goal => (
              <button
                key={goal.id}
                onClick={() => toggleGoal(goal.id)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  note.goalsWorkedOn?.includes(goal.id) 
                    ? 'bg-teal-100 text-teal-700 border-teal-300 font-medium' 
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {goal.description}
              </button>
            ))}
            {participant.goals.length === 0 && <p className="text-sm text-slate-400 italic">No goals set for this participant.</p>}
          </div>
        </div>

        {/* Activities */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Activities Completed</label>
          <div className="flex gap-2 mb-2">
            <input 
              type="text" 
              className="flex-1 p-2 border rounded-lg"
              placeholder="e.g. Visited the library"
              value={activityInput}
              onChange={e => setActivityInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addActivity()}
            />
            <button onClick={addActivity} className="bg-slate-800 text-white px-4 rounded-lg">Add</button>
          </div>
          <ul className="list-disc list-inside text-sm text-slate-600">
            {note.activitiesCompleted?.map((act, i) => (
              <li key={i}>{act}</li>
            ))}
          </ul>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Detailed Notes</label>
          <textarea 
            className="w-full p-3 border rounded-lg h-32"
            placeholder="Describe the session, any incidents, or observations..."
            value={note.notes}
            onChange={e => setNote({...note, notes: e.target.value})}
          />
        </div>

        {/* Expenses / Travel */}
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="flex items-center gap-2 mb-2">
            <Car size={18} className="text-slate-500" />
            <span className="font-medium text-slate-700">Travel</span>
          </div>
          <div className="flex items-center gap-2">
            <input 
              type="number" 
              className="w-24 p-2 border rounded-lg"
              value={note.kilometers}
              onChange={e => setNote({...note, kilometers: parseFloat(e.target.value)})}
            />
            <span className="text-sm text-slate-600">Kilometers traveled during shift</span>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button onClick={onCancel} className="px-4 py-2 text-slate-600 font-medium">Cancel</button>
          <button onClick={handleSave} className="px-6 py-2 bg-teal-600 text-white rounded-lg font-bold hover:bg-teal-700 flex items-center gap-2">
            <Save size={18} /> Save Note
          </button>
        </div>
      </div>
    </div>
  );
};
