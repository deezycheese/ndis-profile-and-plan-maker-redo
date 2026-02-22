import React, { useState } from 'react';
import { Goal, GoalStatus } from '../types';
import { Plus, CheckCircle, Circle, Clock, AlertCircle, Trash2 } from 'lucide-react';

interface GoalManagerProps {
  goals: Goal[];
  onUpdateGoals: (goals: Goal[]) => void;
  onClose: () => void;
}

export const GoalManager: React.FC<GoalManagerProps> = ({ goals, onUpdateGoals, onClose }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<string | null>(null);
  const [newGoal, setNewGoal] = useState<Partial<Goal>>({
    description: '',
    category: 'Independence',
    status: 'in-progress',
    progress: 0,
    startDate: new Date().toISOString().split('T')[0]
  });

  const handleAddGoal = () => {
    if (!newGoal.description) return;
    
    const goal: Goal = {
      id: Date.now().toString(),
      description: newGoal.description,
      category: newGoal.category as any,
      status: newGoal.status as GoalStatus,
      startDate: newGoal.startDate || new Date().toISOString().split('T')[0],
      targetDate: newGoal.targetDate,
      progress: newGoal.progress || 0,
      notes: newGoal.notes
    };

    onUpdateGoals([...goals, goal]);
    setIsAdding(false);
    setNewGoal({
      description: '',
      category: 'Independence',
      status: 'in-progress',
      progress: 0,
      startDate: new Date().toISOString().split('T')[0]
    });
  };

  const handleDeleteGoal = (id: string) => {
    setGoalToDelete(id);
  };

  const confirmDeleteGoal = () => {
    if (goalToDelete) {
      onUpdateGoals(goals.filter(g => g.id !== goalToDelete));
      setGoalToDelete(null);
    }
  };

  const handleUpdateProgress = (id: string, newProgress: number) => {
    const updated = goals.map(g => g.id === id ? { ...g, progress: newProgress } : g);
    onUpdateGoals(updated);
  };

  const handleStatusChange = (id: string, status: GoalStatus) => {
    const updated = goals.map(g => g.id === id ? { ...g, status } : g);
    onUpdateGoals(updated);
  };

  const getStatusIcon = (status: GoalStatus) => {
    switch (status) {
      case 'achieved': return <CheckCircle className="text-green-500" size={20} />;
      case 'in-progress': return <Clock className="text-blue-500" size={20} />;
      case 'needs-support': return <AlertCircle className="text-amber-500" size={20} />;
      default: return <Circle className="text-slate-300" size={20} />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Delete Confirmation Modal */}
      {goalToDelete && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
           <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full animate-in zoom-in-95 duration-200">
              <div className="flex flex-col items-center text-center">
                 <div className="bg-rose-100 p-3 rounded-full text-rose-600 mb-4">
                    <Trash2 size={24} />
                 </div>
                 <h3 className="text-lg font-bold text-slate-800 mb-2">Delete Goal?</h3>
                 <p className="text-slate-500 mb-6">Are you sure you want to delete this goal? This action cannot be undone.</p>
                 <div className="flex gap-3 w-full">
                    <button 
                      onClick={() => setGoalToDelete(null)}
                      className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={confirmDeleteGoal}
                      className="flex-1 px-4 py-2 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700 transition-colors"
                    >
                      Delete
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">NDIS Goal Tracking</h2>
        <button onClick={onClose} className="text-slate-500 hover:text-slate-700">Close</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Goal List */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-700">Current Goals</h3>
            <button 
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-1 text-sm bg-teal-600 text-white px-3 py-1.5 rounded-lg hover:bg-teal-700"
            >
              <Plus size={16} /> Add Goal
            </button>
          </div>

          {goals.length === 0 && !isAdding && (
            <div className="text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              <p className="text-slate-500">No goals set yet.</p>
            </div>
          )}

          {isAdding && (
            <div className="bg-white p-4 rounded-xl border border-teal-200 shadow-sm space-y-3 animate-in fade-in slide-in-from-top-2">
              <input
                type="text"
                placeholder="Goal Description (e.g. Cook a meal independently)"
                className="w-full p-2 border rounded-lg"
                value={newGoal.description}
                onChange={e => setNewGoal({...newGoal, description: e.target.value})}
              />
              <div className="flex gap-2">
                <select 
                  className="p-2 border rounded-lg text-sm flex-1"
                  value={newGoal.category}
                  onChange={e => setNewGoal({...newGoal, category: e.target.value as any})}
                >
                  <option value="Independence">Independence</option>
                  <option value="Social">Social</option>
                  <option value="Health">Health</option>
                  <option value="Work">Work</option>
                  <option value="Education">Education</option>
                </select>
                <input 
                  type="date" 
                  className="p-2 border rounded-lg text-sm"
                  value={newGoal.targetDate || ''}
                  onChange={e => setNewGoal({...newGoal, targetDate: e.target.value})}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setIsAdding(false)} className="px-3 py-1 text-sm text-slate-600">Cancel</button>
                <button onClick={handleAddGoal} className="px-3 py-1 text-sm bg-teal-600 text-white rounded-lg">Save</button>
              </div>
            </div>
          )}

          {goals.map(goal => (
            <div key={goal.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-start gap-3">
                  <div className="mt-1">{getStatusIcon(goal.status)}</div>
                  <div>
                    <p className="font-medium text-slate-800">{goal.description}</p>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{goal.category}</span>
                  </div>
                </div>
                <button 
                  onClick={() => handleDeleteGoal(goal.id)} 
                  className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors border border-rose-200 bg-rose-50/50"
                  title="Delete Goal"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              
              <div className="mt-3 space-y-2">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Progress</span>
                  <span>{goal.progress}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={goal.progress} 
                  onChange={(e) => handleUpdateProgress(goal.id, parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-teal-600"
                />
                
                <div className="flex gap-2 mt-2">
                  {(['in-progress', 'achieved', 'needs-support'] as GoalStatus[]).map(s => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(goal.id, s)}
                      className={`text-xs px-2 py-1 rounded border ${goal.status === s ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200'}`}
                    >
                      {s.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Summary */}
        <div className="bg-slate-50 p-6 rounded-xl h-fit">
          <h3 className="font-semibold text-slate-700 mb-4">Goal Summary</h3>
          <div className="space-y-4">
             <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
               <span className="text-sm text-slate-600">Total Goals</span>
               <span className="font-bold text-xl">{goals.length}</span>
             </div>
             <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
               <span className="text-sm text-green-600">Achieved</span>
               <span className="font-bold text-xl text-green-600">{goals.filter(g => g.status === 'achieved').length}</span>
             </div>
             <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
               <span className="text-sm text-blue-600">In Progress</span>
               <span className="font-bold text-xl text-blue-600">{goals.filter(g => g.status === 'in-progress').length}</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
