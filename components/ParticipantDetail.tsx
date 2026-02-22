import React, { useState } from 'react';
import { ParticipantProfile, Goal, ShiftNote, IncidentReport } from '../types';
import { updateParticipantData } from '../services/storageService';
import { generateDetailedLog } from '../services/geminiService';
import { ArrowLeft, Target, BookOpen, BarChart3, Calendar, Smile, AlertTriangle, Plus, FileText, Clock, MapPin, Trash2, Save, Image as ImageIcon, Sparkles, Loader2, X } from 'lucide-react';
import { GoalManager } from './GoalManager';
import { ShiftNoteForm } from './ShiftNoteForm';
import { IncidentForm } from './IncidentForm';

interface ParticipantDetailProps {
  profile: ParticipantProfile;
  onBack: () => void;
  onGeneratePlan: (profile: ParticipantProfile) => void;
  showNotification: (msg: string, type: 'success' | 'error') => void;
  onUpdateProfile: (profile: ParticipantProfile) => void;
  onDeleteProfile: (id: string) => void;
}

export const ParticipantDetail: React.FC<ParticipantDetailProps> = ({ 
  profile, 
  onBack, 
  onGeneratePlan,
  showNotification,
  onUpdateProfile,
  onDeleteProfile
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'goals' | 'history' | 'incidents' | 'saved_logs'>('overview');
  
  // Modal States
  const [showShiftForm, setShowShiftForm] = useState(false);
  const [showIncidentForm, setShowIncidentForm] = useState(false);
  
  // Detailed Log View State
  const [selectedLog, setSelectedLog] = useState<ShiftNote | null>(null);
  const [isGeneratingLog, setIsGeneratingLog] = useState(false);
  const [logToDelete, setLogToDelete] = useState<string | null>(null);
  const [incidentToDelete, setIncidentToDelete] = useState<string | null>(null);
  const [fullImage, setFullImage] = useState<string | null>(null);

  // --- Handlers ---

  const handleDeleteClick = () => {
    onDeleteProfile(profile.id);
  };

  const handleUpdateGoals = async (updatedGoals: Goal[]) => {
    try {
      const updatedProfile = await updateParticipantData(profile.id, { goals: updatedGoals });
      if (updatedProfile) {
        onUpdateProfile(updatedProfile);
        showNotification('Goals updated successfully', 'success');
      }
    } catch (e) {
      showNotification('Failed to update goals', 'error');
    }
  };

  const handleSaveShiftNote = async (note: ShiftNote) => {
    const updatedNotes = [note, ...(profile.shiftNotes || [])];
    try {
      const updatedProfile = await updateParticipantData(profile.id, { shiftNotes: updatedNotes } as any);
      if (updatedProfile) {
        onUpdateProfile(updatedProfile);
        setShowShiftForm(false);
        showNotification('Shift note saved', 'success');
      }
    } catch (e) {
      showNotification('Failed to save shift note', 'error');
    }
  };

  const handleSaveIncident = async (report: IncidentReport) => {
    const updatedIncidents = [report, ...(profile.incidents || [])];
    try {
      const updatedProfile = await updateParticipantData(profile.id, { incidents: updatedIncidents } as any);
      if (updatedProfile) {
        onUpdateProfile(updatedProfile);
        setShowIncidentForm(false);
        showNotification('Incident reported', 'success');
      }
    } catch (e) {
      showNotification('Failed to report incident', 'error');
    }
  };
  
  const handleGenerateDetailedLog = async (log: ShiftNote) => {
      setIsGeneratingLog(true);
      try {
          const report = await generateDetailedLog(log, profile);
          const updatedLog = { ...log, generatedReport: report };
          
          // Update in profile
          const updatedNotes = profile.shiftNotes.map(n => n.id === log.id ? updatedLog : n);
          const updatedProfile = await updateParticipantData(profile.id, { shiftNotes: updatedNotes } as any);
          
          if (updatedProfile) {
              onUpdateProfile(updatedProfile);
              setSelectedLog(updatedLog); // Update local view
              showNotification("Detailed log generated!", 'success');
          }
      } catch (e) {
          showNotification("Failed to generate log", 'error');
      } finally {
          setIsGeneratingLog(false);
      }
  };
  
  const handleAddImageToLog = (log: ShiftNote) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) {
              const reader = new FileReader();
              reader.onloadend = async () => {
                  const base64 = reader.result as string;
                  const updatedLog = { ...log, images: [...(log.images || []), base64] };
                  
                  const updatedNotes = profile.shiftNotes.map(n => n.id === log.id ? updatedLog : n);
                  try {
                    const updatedProfile = await updateParticipantData(profile.id, { shiftNotes: updatedNotes } as any);
                    if (updatedProfile) {
                        onUpdateProfile(updatedProfile);
                        setSelectedLog(updatedLog);
                        showNotification("Image added to log", 'success');
                    }
                  } catch (e) {
                    showNotification("Failed to add image", 'error');
                  }
              };
              reader.readAsDataURL(file);
          }
      };
      input.click();
  };

  const initiateDeleteLog = (e: React.MouseEvent, logId: string) => {
    e.stopPropagation();
    setLogToDelete(logId);
  };

  const confirmDeleteLog = async () => {
    if (!logToDelete) return;

    const updatedNotes = profile.shiftNotes.filter(n => n.id !== logToDelete);
    try {
      const updatedProfile = await updateParticipantData(profile.id, { shiftNotes: updatedNotes } as any);
      if (updatedProfile) {
          onUpdateProfile(updatedProfile);
          if (selectedLog?.id === logToDelete) {
              setSelectedLog(null);
          }
          showNotification('Log deleted successfully', 'success');
      }
    } catch (e) {
      showNotification('Failed to delete log', 'error');
    }
    setLogToDelete(null);
  };

  const initiateDeleteIncident = (e: React.MouseEvent, incidentId: string) => {
    e.stopPropagation();
    setIncidentToDelete(incidentId);
  };

  const confirmDeleteIncident = async () => {
    if (!incidentToDelete) return;

    const updatedIncidents = profile.incidents.filter(i => i.id !== incidentToDelete);
    try {
      const updatedProfile = await updateParticipantData(profile.id, { incidents: updatedIncidents } as any);
      if (updatedProfile) {
          onUpdateProfile(updatedProfile);
          showNotification('Incident report deleted', 'success');
      }
    } catch (e) {
      showNotification('Failed to delete incident', 'error');
    }
    setIncidentToDelete(null);
  };

  const TabButton = ({ id, label, icon }: { id: typeof activeTab, label: string, icon: React.ReactNode }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex-1 py-4 flex items-center justify-center gap-2 border-b-2 font-medium transition-colors ${
        activeTab === id 
          ? 'border-teal-600 text-teal-800 bg-teal-50/50' 
          : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
      }`}
    >
      {icon} <span className="hidden sm:inline">{label}</span>
    </button>
  );

  // Modal Overlay
  const Modal = ({ children }: { children: React.ReactNode }) => (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl my-8">
        {children}
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto animate-fadeIn pb-20">
      
      {/* Modals */}
      {showShiftForm && (
        <Modal>
          <ShiftNoteForm 
            participant={profile} 
            onSave={handleSaveShiftNote} 
            onCancel={() => setShowShiftForm(false)} 
          />
        </Modal>
      )}

      {showIncidentForm && (
        <Modal>
          <IncidentForm 
            reporterName="Support Worker" // Could be dynamic if we had user auth
            onSave={handleSaveIncident} 
            onCancel={() => setShowIncidentForm(false)} 
          />
        </Modal>
      )}

       {/* Delete Confirmation Modal */}
      {logToDelete && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200">
           <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full animate-in zoom-in-95 duration-200">
              <div className="flex flex-col items-center text-center">
                 <div className="bg-rose-100 p-3 rounded-full text-rose-600 mb-4">
                    <Trash2 size={24} />
                 </div>
                 <h3 className="text-lg font-bold text-slate-800 mb-2">Delete Log?</h3>
                 <p className="text-slate-500 mb-6">Are you sure you want to delete this log? This action cannot be undone.</p>
                 <div className="flex gap-3 w-full">
                    <button 
                      onClick={() => setLogToDelete(null)}
                      className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={confirmDeleteLog}
                      className="flex-1 px-4 py-2 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700 transition-colors"
                    >
                      Delete
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Delete Incident Confirmation Modal */}
      {incidentToDelete && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200">
           <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full animate-in zoom-in-95 duration-200">
              <div className="flex flex-col items-center text-center">
                 <div className="bg-rose-100 p-3 rounded-full text-rose-600 mb-4">
                    <Trash2 size={24} />
                 </div>
                 <h3 className="text-lg font-bold text-slate-800 mb-2">Delete Incident?</h3>
                 <p className="text-slate-500 mb-6">Are you sure you want to delete this incident report? This action cannot be undone.</p>
                 <div className="flex gap-3 w-full">
                    <button 
                      onClick={() => setIncidentToDelete(null)}
                      className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={confirmDeleteIncident}
                      className="flex-1 px-4 py-2 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700 transition-colors"
                    >
                      Delete
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Image Lightbox */}
      {fullImage && (
        <div 
          className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setFullImage(null)}
        >
          <button 
            className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
            onClick={() => setFullImage(null)}
          >
            <X size={32} />
          </button>
          <img 
            src={fullImage} 
            alt="Full size preview" 
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
      
      {/* Detailed Log View Modal */}
      {selectedLog && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white w-full max-w-4xl rounded-xl shadow-2xl my-8 flex flex-col max-h-[90vh]">
                  <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-xl">
                      <div>
                          <h3 className="font-bold text-lg text-slate-800">Session Log Details</h3>
                          <p className="text-sm text-slate-500">{new Date(selectedLog.date).toLocaleDateString()} • {selectedLog.startTime} - {selectedLog.endTime}</p>
                      </div>
                      <button onClick={() => setSelectedLog(null)} className="p-2 hover:bg-slate-200 rounded-full text-slate-500">
                          <X size={20} />
                      </button>
                  </div>
                  
                  <div className="p-6 overflow-y-auto flex-grow space-y-8">
                      {/* Images Section */}
                      {selectedLog.images && selectedLog.images.length > 0 && (
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                              {selectedLog.images.map((img, idx) => (
                                  <div 
                                    key={idx} 
                                    className="relative group cursor-zoom-in"
                                    onClick={() => setFullImage(img)}
                                  >
                                    <img 
                                      src={img} 
                                      alt={`Log attachment ${idx}`} 
                                      className="w-full h-48 object-cover rounded-lg border border-slate-200 shadow-sm transition-transform group-hover:scale-[1.02]" 
                                    />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100">
                                      <ImageIcon className="text-white drop-shadow-md" size={32} />
                                    </div>
                                  </div>
                              ))}
                          </div>
                      )}
                      
                      {/* Generated Report */}
                      {selectedLog.generatedReport ? (
                          <div className="prose max-w-none bg-slate-50 p-6 rounded-xl border border-slate-200">
                              <h4 className="flex items-center gap-2 text-indigo-700 font-bold text-lg mb-4 border-b border-indigo-100 pb-2">
                                  <Sparkles size={20} /> Professional Session Report
                              </h4>
                              <div className="whitespace-pre-wrap text-slate-700 font-serif leading-relaxed">
                                  {selectedLog.generatedReport}
                              </div>
                          </div>
                      ) : (
                          <div className="text-center py-8 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                              <p className="text-slate-500 mb-4">No detailed report generated yet.</p>
                              <button 
                                  onClick={() => handleGenerateDetailedLog(selectedLog)}
                                  disabled={isGeneratingLog}
                                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 shadow-lg flex items-center gap-2 mx-auto disabled:opacity-50"
                              >
                                  {isGeneratingLog ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                                  Generate Professional Report
                              </button>
                          </div>
                      )}
                      
                      {/* Raw Notes */}
                      <div>
                          <h4 className="font-bold text-slate-700 mb-2 uppercase text-xs tracking-wider">Original Notes</h4>
                          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 text-slate-700 whitespace-pre-wrap text-sm">
                              {selectedLog.notes}
                          </div>
                      </div>
                  </div>
                  
                  <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-xl flex justify-between items-center">
                      <button 
                          onClick={() => handleAddImageToLog(selectedLog)}
                          className="text-slate-600 hover:text-teal-600 font-medium flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white transition-colors"
                      >
                          <ImageIcon size={18} /> Add Images
                      </button>
                      
                      <div className="flex gap-2">
                          <button 
                              onClick={() => setSelectedLog(null)}
                              className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-medium"
                          >
                              Close
                          </button>
                          {!selectedLog.generatedReport && (
                              <button 
                                  onClick={() => handleGenerateDetailedLog(selectedLog)}
                                  disabled={isGeneratingLog}
                                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 flex items-center gap-2 disabled:opacity-50"
                              >
                                  {isGeneratingLog ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />} Generate Report
                              </button>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center text-slate-500 hover:text-teal-600 font-medium">
          <ArrowLeft size={20} className="mr-1" /> Back to Dashboard
        </button>
        <div className="flex gap-2">
          <button 
            onClick={handleDeleteClick}
            className="bg-white border border-slate-200 text-rose-500 hover:bg-rose-50 hover:border-rose-200 px-4 py-2 rounded-lg font-bold transition-colors flex items-center gap-2"
            title="Delete Profile"
          >
            <Trash2 size={18} />
          </button>
          <button 
            onClick={() => setShowIncidentForm(true)}
            className="bg-rose-100 hover:bg-rose-200 text-rose-700 px-4 py-2 rounded-lg font-bold transition-colors flex items-center gap-2"
          >
            <AlertTriangle size={18} /> Report Incident
          </button>
          <button 
            onClick={() => onGeneratePlan(profile)}
            className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2 rounded-lg font-bold shadow-md transition-colors flex items-center gap-2"
          >
            <Calendar size={18} /> Generate Plan
          </button>
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col sm:flex-row items-center gap-6 mb-8">
         <div className="w-24 h-24 rounded-full bg-slate-100 flex-shrink-0 border-4 border-white shadow-lg overflow-hidden">
            {profile.avatar ? (
              <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <Smile size={48} />
              </div>
            )}
         </div>
         <div className="text-center sm:text-left">
            <h1 className="text-3xl font-bold text-slate-800">{profile.name}</h1>
            <p className="text-slate-500">{profile.age} years old</p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-2">
               <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">
                 {profile.goals?.filter(g => g.status === 'in-progress').length || 0} Active Goals
               </span>
               <span className="bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-xs font-bold">
                 {profile.shiftNotes?.length || 0} Shifts Completed
               </span>
               {(profile.incidents?.length || 0) > 0 && (
                 <span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                   <AlertTriangle size={12} /> {profile.incidents.length} Incidents
                 </span>
               )}
            </div>
         </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden min-h-[500px] flex flex-col">
        <div className="flex border-b border-slate-200 overflow-x-auto">
          <TabButton id="overview" label="Overview" icon={<BarChart3 size={18} />} />
          <TabButton id="goals" label="Goals" icon={<Target size={18} />} />
          <TabButton id="saved_logs" label="Saved Logs" icon={<Save size={18} />} />
          <TabButton id="history" label="History" icon={<BookOpen size={18} />} />
          <TabButton id="incidents" label="Incidents" icon={<AlertTriangle size={18} />} />
        </div>

        <div className="p-6 md:p-8 flex-grow bg-slate-50/30">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="grid md:grid-cols-2 gap-8">
               <div className="space-y-6">
                  <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                       <Smile className="text-teal-500" /> Hobbies & Interests
                    </h3>
                    <div className="flex flex-wrap gap-2">
                       {profile.hobbies.map((h, i) => (
                         <span key={i} className="px-3 py-1 bg-teal-50 text-teal-700 rounded-lg text-sm border border-teal-100">{h}</span>
                       ))}
                       {profile.hobbies.length === 0 && <p className="text-slate-400 text-sm">No hobbies listed.</p>}
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-rose-100 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                       <Target className="text-rose-500" /> Boundaries
                    </h3>
                    <div className="flex flex-wrap gap-2">
                       {profile.boundaries.map((b, i) => (
                         <span key={i} className="px-3 py-1 bg-rose-50 text-rose-700 rounded-lg text-sm border border-rose-100">{b}</span>
                       ))}
                       {profile.boundaries.length === 0 && <p className="text-slate-400 text-sm">No boundaries listed.</p>}
                    </div>
                  </div>
               </div>

               <div className="space-y-6">
                  <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                     <h3 className="font-bold text-indigo-900 mb-4">Quick Stats</h3>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                           <div className="text-2xl font-bold text-indigo-600">{profile.goals?.filter(g => g.status === 'achieved').length || 0}</div>
                           <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Goals Achieved</div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                           <div className="text-2xl font-bold text-indigo-600">{profile.shiftNotes?.length || 0}</div>
                           <div className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Shifts Completed</div>
                        </div>
                     </div>
                  </div>

                  {/* Recent Activity */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-4">Recent Activity</h3>
                    <div className="space-y-3">
                      {(profile.shiftNotes || []).slice(0, 3).map(note => (
                        <div key={note.id} className="flex items-center gap-3 text-sm border-b border-slate-50 pb-2 last:border-0">
                          <div className="bg-teal-100 p-2 rounded-full text-teal-600"><Clock size={14} /></div>
                          <div>
                            <p className="font-medium text-slate-700">{new Date(note.date).toLocaleDateString()}</p>
                            <p className="text-slate-500 truncate w-48">{note.notes}</p>
                          </div>
                        </div>
                      ))}
                      {(profile.shiftNotes || []).length === 0 && <p className="text-slate-400 text-sm">No recent activity.</p>}
                    </div>
                  </div>
               </div>
            </div>
          )}

          {/* GOALS TAB */}
          {activeTab === 'goals' && (
            <GoalManager 
              goals={profile.goals || []} 
              onUpdateGoals={handleUpdateGoals} 
              onClose={() => setActiveTab('overview')} 
            />
          )}
          
          {/* SAVED LOGS TAB */}
          {activeTab === 'saved_logs' && (
              <div className="space-y-6">
                  <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                      <Save className="text-teal-600" /> Saved Session Logs
                  </h3>
                  <p className="text-slate-500">Click on a log to view details, add images, or generate a professional report.</p>
                  
                  <div className="grid gap-4">
                     {(profile.shiftNotes || []).length === 0 && (
                       <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                         <FileText size={48} className="mx-auto text-slate-300 mb-2" />
                         <p className="text-slate-500">No saved logs found.</p>
                       </div>
                     )}
                     {(profile.shiftNotes || []).map((note) => (
                        <div 
                          key={note.id} 
                          onClick={() => setSelectedLog(note)}
                          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                        >
                           <div className="flex justify-between items-start">
                              <div>
                                 <h4 className="font-bold text-lg text-slate-800 group-hover:text-teal-600 transition-colors">
                                     {new Date(note.date).toLocaleDateString()}
                                 </h4>
                                 <p className="text-sm text-slate-500">{note.startTime} - {note.endTime}</p>
                              </div>
                              <div className="flex gap-2 items-center">
                                  {note.generatedReport && (
                                      <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                                          <Sparkles size={12} /> Report Ready
                                      </span>
                                  )}
                                  {note.images && note.images.length > 0 && (
                                      <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                                          <ImageIcon size={12} /> {note.images.length}
                                      </span>
                                  )}
                                  <button
                                      onClick={(e) => initiateDeleteLog(e, note.id)}
                                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors border border-rose-200 bg-rose-50/50"
                                      title="Delete Log"
                                  >
                                      <Trash2 size={16} />
                                  </button>
                              </div>
                           </div>
                           <p className="text-slate-600 mt-3 line-clamp-2 text-sm">{note.notes}</p>
                        </div>
                     ))}
                  </div>
              </div>
          )}

          {/* HISTORY / SHIFT NOTES TAB (Legacy View) */}
          {activeTab === 'history' && (
             <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-800">Shift History</h3>
                  <button 
                    onClick={() => setShowShiftForm(true)}
                    className="bg-teal-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-teal-700 flex items-center gap-2"
                  >
                    <Plus size={18} /> Add Manual Note
                  </button>
                </div>

                <div className="grid gap-4">
                   {(profile.shiftNotes || []).length === 0 && (
                     <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                       <FileText size={48} className="mx-auto text-slate-300 mb-2" />
                       <p className="text-slate-500">No shift notes recorded yet.</p>
                     </div>
                   )}
                   {(profile.shiftNotes || []).map((note) => (
                      <div key={note.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative">
                         <button 
                           onClick={(e) => initiateDeleteLog(e, note.id)}
                           className="absolute top-4 right-4 p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-all border border-rose-200 bg-rose-50/50"
                           title="Delete Note"
                         >
                           <Trash2 size={18} />
                         </button>
                         <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-4">
                            <div>
                               <div className="flex items-center gap-2 mb-1">
                                 <h4 className="font-bold text-lg text-slate-800">{new Date(note.date).toLocaleDateString()}</h4>
                                 <span className="text-sm text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                   {note.startTime} - {note.endTime}
                                 </span>
                               </div>
                               <div className="flex gap-2 text-sm text-slate-500">
                                  <span className="flex items-center gap-1"><MapPin size={14} /> {note.kilometers}km</span>
                                  {note.expenses.length > 0 && <span className="flex items-center gap-1">• ${note.expenses.reduce((a,b) => a + b.amount, 0)} exp</span>}
                               </div>
                            </div>
                            <div className="flex gap-4 bg-slate-50 p-2 rounded-lg">
                               <div className="text-center">
                                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Start</span>
                                  <span className={`font-medium ${note.moodStart === 'happy' ? 'text-green-500' : 'text-slate-600'}`}>{note.moodStart}</span>
                               </div>
                               <div className="w-px bg-slate-200"></div>
                               <div className="text-center">
                                  <span className="text-[10px] text-slate-400 uppercase font-bold block">End</span>
                                  <span className={`font-medium ${note.moodEnd === 'happy' ? 'text-green-500' : 'text-slate-600'}`}>{note.moodEnd}</span>
                               </div>
                            </div>
                         </div>
                         
                         <div className="space-y-3">
                           {note.activitiesCompleted.length > 0 && (
                             <div>
                               <p className="text-xs font-bold text-slate-500 uppercase mb-1">Activities</p>
                               <div className="flex flex-wrap gap-2">
                                 {note.activitiesCompleted.map((act, i) => (
                                   <span key={i} className="text-sm bg-slate-100 text-slate-700 px-2 py-1 rounded">{act}</span>
                                 ))}
                               </div>
                             </div>
                           )}
                           
                           <div>
                             <p className="text-xs font-bold text-slate-500 uppercase mb-1">Notes</p>
                             <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">{note.notes}</p>
                           </div>

                           {note.images && note.images.length > 0 && (
                             <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                               {note.images.map((img, idx) => (
                                 <img 
                                   key={idx} 
                                   src={img} 
                                   alt="attachment" 
                                   className="w-16 h-16 object-cover rounded-lg border border-slate-200 cursor-zoom-in hover:opacity-80 transition-opacity"
                                   onClick={() => setFullImage(img)}
                                 />
                               ))}
                             </div>
                           )}
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {/* INCIDENTS TAB */}
          {activeTab === 'incidents' && (
             <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-800">Incident Reports</h3>
                  <button 
                    onClick={() => setShowIncidentForm(true)}
                    className="bg-rose-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-rose-700 flex items-center gap-2 shadow-lg shadow-rose-100"
                  >
                    <AlertTriangle size={18} /> Report Incident
                  </button>
                </div>

                <div className="grid gap-4">
                   {(profile.incidents || []).length === 0 && (
                     <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                       <AlertTriangle size={48} className="mx-auto text-slate-300 mb-2" />
                       <p className="text-slate-500">No incidents reported.</p>
                     </div>
                   )}
                   {(profile.incidents || []).map((inc) => (
                      <div key={inc.id} className="bg-white p-5 rounded-xl border-l-4 border-rose-500 shadow-sm relative">
                         <button 
                           onClick={(e) => initiateDeleteIncident(e, inc.id)}
                           className="absolute top-4 right-4 p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-all border border-rose-200 bg-rose-50/50"
                           title="Delete Incident"
                         >
                           <Trash2 size={18} />
                         </button>
                         <div className="flex justify-between items-start mb-2">
                            <div>
                               <h4 className="font-bold text-lg text-slate-800">{inc.location}</h4>
                               <p className="text-sm text-slate-500">{new Date(inc.date).toLocaleDateString()} at {inc.time}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                              inc.severity === 'Critical' ? 'bg-rose-600 text-white' :
                              inc.severity === 'High' ? 'bg-orange-500 text-white' :
                              inc.severity === 'Medium' ? 'bg-amber-400 text-white' :
                              'bg-slate-200 text-slate-600'
                            }`}>
                              {inc.severity} Severity
                            </span>
                         </div>
                         <div className="mt-4 space-y-3">
                           <div>
                             <p className="text-xs font-bold text-slate-500 uppercase">Description</p>
                             <p className="text-slate-800">{inc.description}</p>
                           </div>
                           <div>
                             <p className="text-xs font-bold text-slate-500 uppercase">Action Taken</p>
                             <p className="text-slate-800">{inc.immediateAction}</p>
                           </div>
                           <div className="pt-2 border-t border-slate-100 flex justify-between text-xs text-slate-400">
                             <span>Reported by: {inc.reportedBy}</span>
                             <span>ID: {inc.id}</span>
                           </div>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          )}

        </div>
      </div>
    </div>
  );
};