import React, { useEffect, useState, useRef } from 'react';
import { ParticipantProfile } from '../types';
import { getProfiles, deleteProfile } from '../services/storageService';
import { createDemoData } from '../services/demoData';
import { Plus, Edit2, Trash2, Calendar, User, Search, Smile, Clock, ChevronRight, BarChart3, Database, MoreVertical, Users } from 'lucide-react';

interface ParticipantDashboardDashboardProps {
  profiles: ParticipantProfile[];
  onCreateProfile: () => void;
  onEditProfile: (profile: ParticipantProfile) => void;
  onGeneratePlan: (profile: ParticipantProfile) => void;
  onQuickPlan: () => void;
  showNotification: (msg: string, type: 'success' | 'error') => void;
  onOpenDetail: (profile: ParticipantProfile) => void;
  onDeleteProfile: (id: string) => void;
  onLoadDemo: () => void;
  isSharedView?: boolean;
}

export const ParticipantDashboard: React.FC<ParticipantDashboardDashboardProps> = ({ 
  profiles,
  onCreateProfile, 
  onEditProfile, 
  onGeneratePlan,
  onQuickPlan,
  showNotification,
  onOpenDetail,
  onDeleteProfile,
  onLoadDemo,
  isSharedView = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Context Menu State
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, profileId: string } | null>(null);
  const contextMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
        if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
            setContextMenu(null);
        }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => {
        document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  const handleDelete = (id: string, name: string, e?: React.MouseEvent) => {
    if (isSharedView) return;
    if (e) e.stopPropagation();
    setContextMenu(null);
    onDeleteProfile(id);
  };

  const handleEditClick = (profile: ParticipantProfile, e?: React.MouseEvent) => {
    if (isSharedView) return;
    if (e) e.stopPropagation();
    setContextMenu(null);
    onEditProfile(profile);
  };
  
  const handleContextMenu = (e: React.MouseEvent, profile: ParticipantProfile) => {
      if (isSharedView) return;
      e.preventDefault(); // Prevent default browser context menu
      setContextMenu({
          x: e.clientX,
          y: e.clientY,
          profileId: profile.id
      });
  };

  const filteredProfiles = profiles.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn relative">
      
      {/* Custom Context Menu */}
      {contextMenu && !isSharedView && (
          <div 
            ref={contextMenuRef}
            className="fixed bg-white rounded-lg shadow-xl border border-slate-200 py-2 z-50 w-48 animate-in fade-in zoom-in-95 duration-100"
            style={{ top: contextMenu.y, left: contextMenu.x }}
          >
              <button 
                onClick={() => {
                    const p = profiles.find(p => p.id === contextMenu.profileId);
                    if (p) handleDelete(p.id, p.name);
                }}
                className="w-full text-left px-4 py-2 text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium text-sm"
              >
                  <Trash2 size={16} /> Permanently Delete
              </button>
              <button 
                onClick={() => {
                    const p = profiles.find(p => p.id === contextMenu.profileId);
                    if (p) handleEditClick(p);
                }}
                className="w-full text-left px-4 py-2 text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium text-sm"
              >
                  <Edit2 size={16} /> Edit Profile
              </button>
          </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-800">
                {isSharedView ? "Shared Participant Dashboard" : "Participant Dashboard"}
              </h2>
              {isSharedView && (
                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-100 text-rose-600 text-[10px] font-bold rounded-full animate-pulse">
                  <div className="w-1.5 h-1.5 bg-rose-600 rounded-full"></div>
                  LIVE VIEW
                </span>
              )}
            </div>
            <p className="text-slate-500">
              {isSharedView ? "Viewing a shared workspace in real-time." : "Manage profiles, track goals, and generate plans."}
            </p>
          </div>
        </div>
        {!isSharedView && (
          <div className="flex gap-3 w-full md:w-auto">
             <button 
              onClick={onQuickPlan}
              className="flex-1 md:flex-none items-center justify-center gap-2 px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-bold hover:border-teal-500 hover:text-teal-600 transition-all"
            >
              <Calendar size={18} /> Quick Plan
            </button>
            <button 
              onClick={onCreateProfile}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-700 shadow-lg shadow-teal-600/20 transition-all"
            >
              <Plus size={20} /> New Profile
            </button>
          </div>
        )}
      </div>

      {/* Collaboration Section */}
      {!isSharedView && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-white p-3 rounded-xl text-indigo-600 shadow-sm">
              <Users size={24} />
            </div>
            <div>
              <h3 className="font-bold text-indigo-900">Collaborate with Colleagues</h3>
              <p className="text-indigo-700/70 text-sm">Enter a 6-digit code to view a shared dashboard in real-time.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-grow md:w-48">
              <input 
                type="text" 
                maxLength={6}
                placeholder="Enter 6-digit code"
                id="collab-code-input"
                className="w-full px-4 py-3 bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono font-bold text-center tracking-widest"
              />
            </div>
            <button 
              onClick={() => {
                const input = document.getElementById('collab-code-input') as HTMLInputElement;
                if (input && input.value.length === 6) {
                  // Trigger the connect logic from App.tsx via a custom event or prop
                  const event = new CustomEvent('connect-workspace', { detail: input.value });
                  window.dispatchEvent(event);
                  input.value = '';
                } else {
                  showNotification("Please enter a valid 6-digit code", 'error');
                }
              }}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
            >
              Connect
            </button>
          </div>
        </div>
      )}

      {/* Stats Bar - Always Visible to show capability */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase">Participants</p>
            <p className="text-2xl font-bold text-slate-800">{profiles.length}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase">Active Goals</p>
            <p className="text-2xl font-bold text-indigo-600">
              {profiles.reduce((acc, p) => acc + (p.goals?.filter(g => g.status === 'in-progress').length || 0), 0)}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase">Shifts Logged</p>
            <p className="text-2xl font-bold text-teal-600">
              {profiles.reduce((acc, p) => acc + (p.shiftNotes?.length || 0), 0)}
            </p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase">Incidents</p>
            <p className="text-2xl font-bold text-rose-600">
              {profiles.reduce((acc, p) => acc + (p.incidents?.length || 0), 0)}
            </p>
          </div>
      </div>

      {/* Search Bar */}
      {profiles.length > 0 && (
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search participants..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition-shadow focus:shadow-md"
          />
        </div>
      )}

      {/* Profiles Grid */}
      {profiles.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
            <User size={40} />
          </div>
          <h3 className="text-xl font-semibold text-slate-700 mb-2">No Participants Yet</h3>
          <p className="text-slate-500 mb-6 max-w-md mx-auto">Create a profile to save hobbies and boundaries for faster planning next time.</p>
          <div className="flex justify-center gap-4">
            <button 
              onClick={onLoadDemo}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-100 transition-colors"
            >
              <Database size={18} /> Load Demo Data
            </button>
            <button 
              onClick={onCreateProfile}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-600 text-white font-bold hover:bg-teal-700 transition-colors"
            >
              <Plus size={18} /> Create Profile
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProfiles.map((profile) => (
            <div 
              key={profile.id} 
              onClick={() => onOpenDetail(profile)}
              onContextMenu={(e) => handleContextMenu(e, profile)}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all border border-slate-100 overflow-hidden flex flex-col group cursor-pointer ring-0 hover:ring-2 hover:ring-teal-500/50 relative"
            >
              <div className="p-6 flex items-start gap-4 flex-grow">
                 <div className="flex-shrink-0">
                    {profile.avatar ? (
                      <img src={profile.avatar} alt={profile.name} className="w-20 h-20 rounded-full object-cover border-2 border-teal-100" />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-teal-50 flex items-center justify-center text-teal-300 border-2 border-teal-100">
                        <Smile size={40} />
                      </div>
                    )}
                 </div>
                 <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-start">
                      <h3 className="text-xl font-bold text-slate-800 truncate">{profile.name}</h3>
                      <ChevronRight size={20} className="text-slate-300 group-hover:text-teal-500 transition-colors" />
                    </div>
                    <p className="text-slate-500 text-sm mb-2">{profile.age} years old</p>
                    
                    {/* Goal & Log Summary */}
                    <div className="flex gap-2 mb-3">
                       <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold border border-indigo-100">
                         {profile.goals?.length || 0} Goals
                       </span>
                       <span className="text-[10px] bg-teal-50 text-teal-600 px-2 py-0.5 rounded font-bold border border-teal-100">
                         {profile.shiftNotes?.length || 0} Shifts
                       </span>
                       {(profile.incidents?.length || 0) > 0 && (
                         <span className="text-[10px] bg-rose-50 text-rose-600 px-2 py-0.5 rounded font-bold border border-rose-100">
                           {profile.incidents?.length} Incidents
                         </span>
                       )}
                    </div>

                    <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-auto">
                      <Clock size={10} /> Edited: {new Date(profile.updatedAt).toLocaleDateString()}
                    </p>
                 </div>
              </div>
              
              <div className="bg-slate-50 p-4 border-t border-slate-100 flex gap-2">
                 <button 
                   onClick={(e) => { e.stopPropagation(); onGeneratePlan(profile); }}
                   className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-2 px-3 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
                 >
                   <Calendar size={16} /> Generate Plan
                 </button>
                 {!isSharedView && (
                   <>
                    <button 
                      onClick={(e) => handleEditClick(profile, e)}
                      className="p-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                      title="Edit Profile"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={(e) => handleDelete(profile.id, profile.name, e)}
                      className="p-2 bg-white border border-slate-200 text-rose-500 rounded-lg hover:bg-rose-50 hover:border-rose-200 transition-colors"
                      title="Delete Profile"
                    >
                      <Trash2 size={18} />
                    </button>
                   </>
                 )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};