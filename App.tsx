import React, { useState, useEffect, useRef } from 'react';
import { InputForm } from './components/InputForm';
import { PlanDisplay } from './components/PlanDisplay';
import { ParticipantDashboard } from './components/ParticipantDashboard';
import { ProfileForm } from './components/ProfileForm';
import { ParticipantDetail } from './components/ParticipantDetail';
import { Notification } from './components/Notification';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { AppState, GeneratedPlans, Participant, SupportTime, ParticipantProfile, PlanMode, NotificationState, NotificationType, FocusArea, InputFormData, User } from './types';
import { generatePlans } from './services/geminiService';
import { deleteProfile, getCurrentUser, logoutUser, getProfiles, saveProfile } from './services/storageService';
import { createDemoData } from './services/demoData';
import { CollaborationService } from './services/collaborationService';
import { Sparkles, LayoutDashboard, Eye, EyeOff, LogOut, User as UserIcon, Share2, Users, Link as LinkIcon, Check, Trash2 } from 'lucide-react';
import { nanoid } from 'nanoid';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(getCurrentUser());
  const [appState, setAppState] = useState<AppState>(currentUser ? AppState.DASHBOARD : AppState.LANDING);
  const [plans, setPlans] = useState<GeneratedPlans | null>(null);
  const [participant, setParticipant] = useState<Participant>({ name: '', age: '' });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Collaboration State
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [remoteCursors, setRemoteCursors] = useState<Record<string, { name: string, x: number, y: number }>>({});
  const [activeUsers, setActiveUsers] = useState<Record<string, string>>({});
  const [isPaused, setIsPaused] = useState(false);
  const [isViewingShared, setIsViewingShared] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [sharedProfiles, setSharedProfiles] = useState<ParticipantProfile[]>([]);
  const collabServiceRef = useRef<CollaborationService | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [connectCode, setConnectCode] = useState('');
  const [pendingConnection, setPendingConnection] = useState<{ code: string, ownerName: string } | null>(null);

  // Profiles State (Lifted for Sync)
  const [profiles, setProfiles] = useState<ParticipantProfile[]>([]);
  
  // Sync profiles when user changes
  useEffect(() => {
    const loadProfiles = async () => {
      if (currentUser) {
        const data = await getProfiles();
        setProfiles(data);
      } else {
        setProfiles([]);
      }
    };
    loadProfiles();
  }, [currentUser]);
  
  // Auth Modal State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  
  // Input Form Persistence
  const [inputFormData, setInputFormData] = useState<InputFormData | null>(null);
  
  // Privacy Mode
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);
  
  // State for Profile Management
  const [selectedProfile, setSelectedProfile] = useState<ParticipantProfile | null>(null);
  const [editingProfile, setEditingProfile] = useState<ParticipantProfile | undefined>(undefined);

  // Notification State
  const [notification, setNotification] = useState<NotificationState>({
    message: '',
    type: 'success',
    isVisible: false
  });

  // Initialize Collaboration
  useEffect(() => {
    const handleConnectEvent = (e: any) => {
      const code = e.detail;
      if (currentUser) {
        setWorkspaceId(code);
        initCollab(code, currentUser, false);
        showNotification("Connecting to shared dashboard...", 'info');
      }
    };

    window.addEventListener('connect-workspace', handleConnectEvent);
    return () => {
      window.removeEventListener('connect-workspace', handleConnectEvent);
      collabServiceRef.current?.disconnect();
    };
  }, [currentUser]);

  const initCollab = async (id: string, user: User, ownerFlag: boolean) => {
    if (collabServiceRef.current) {
      collabServiceRef.current.disconnect();
    }

    setIsOwner(ownerFlag);

    collabServiceRef.current = new CollaborationService(
      (remoteState) => {
        if (isPaused) return;
        // Only update shared profiles if we are NOT the owner
        if (!ownerFlag) {
          setSharedProfiles(remoteState);
          setIsViewingShared(true);
          setIsSyncing(true);
          setTimeout(() => setIsSyncing(false), 1000);
        }
      },
      (cursorData) => {
        if (isPaused) return;
        setRemoteCursors(prev => ({
          ...prev,
          [cursorData.userId]: { name: cursorData.name, x: cursorData.x, y: cursorData.y }
        }));
      },
      async (presenceData) => {
        if (presenceData.action === 'join') {
          setActiveUsers(prev => ({ ...prev, [presenceData.userId]: presenceData.name }));
          showNotification(`${presenceData.name} joined the workspace`, 'info');
          
          // If we are the owner, sync our current profiles to the new joiner
          if (id && ownerFlag) {
            // Use the latest profiles from state
            const currentProfiles = await getProfiles();
            collabServiceRef.current?.sync(currentProfiles);
          }
        } else {
          setActiveUsers(prev => {
            const next = { ...prev };
            delete next[presenceData.userId];
            return next;
          });
          setRemoteCursors(prev => {
            const next = { ...prev };
            delete next[presenceData.userId];
            return next;
          });
        }
      },
      (error) => {
        showNotification(error, 'error');
        setWorkspaceId(null);
        setActiveUsers({});
        setRemoteCursors({});
        setIsViewingShared(false);
        setIsOwner(false);
      },
      (pausedStatus) => {
        setIsPaused(pausedStatus);
        showNotification(pausedStatus ? "Your visibility has been paused by the owner" : "Your visibility has been restored", 'info');
      }
    );

    collabServiceRef.current.connect(id, user.id, user.name);
  };

  const handleShare = async () => {
    if (!currentUser) {
      showNotification("Please log in to share workspace", 'error');
      return;
    }
    let id = workspaceId;
    if (!id || isViewingShared) {
      // Generate a more unique numeric string for every account
      id = (Math.floor(100000 + Math.random() * 900000).toString() + currentUser.id.slice(-4));
      setWorkspaceId(id);
      setIsViewingShared(false);
      initCollab(id, currentUser, true);
      // Initial sync
      const currentProfiles = await getProfiles();
      collabServiceRef.current?.sync(currentProfiles);
    }
    setShowShareModal(true);
  };

  const handleConnect = async () => {
    if (!currentUser) {
      showNotification("Please log in to connect", 'error');
      return;
    }
    if (connectCode.length < 6) {
      showNotification("Please enter a valid connection code", 'error');
      return;
    }

    try {
      const response = await fetch(`/api/workspace-info/${connectCode}`);
      const data = await response.json();
      
      if (data.success) {
        setPendingConnection({ code: connectCode, ownerName: data.ownerName });
      } else {
        showNotification(data.error || "Workspace not found", 'error');
      }
    } catch (err) {
      showNotification("Failed to connect to server", 'error');
    }
  };

  const confirmConnection = () => {
    if (pendingConnection && currentUser) {
      const { code } = pendingConnection;
      setWorkspaceId(code);
      setSharedProfiles([]); // Clear previous shared profiles
      setIsViewingShared(true);
      initCollab(code, currentUser, false);
      setConnectCode('');
      setPendingConnection(null);
      showNotification("Connected to shared dashboard", 'success');
    }
  };

  const handleToggleDashboard = () => {
    setIsViewingShared(!isViewingShared);
    showNotification(isViewingShared ? "Switched to your dashboard" : "Switched to shared dashboard", 'info');
  };

  const handleManualSync = () => {
    if (collabServiceRef.current && isOwner) {
      collabServiceRef.current.sync(profiles);
      showNotification("Dashboard synced with collaborators", 'success');
    }
  };

  const handleKickUser = (userId: string) => {
    collabServiceRef.current?.kickUser(userId);
    showNotification("User removed permanently", 'success');
  };

  const handleTogglePause = (userId: string) => {
    collabServiceRef.current?.togglePauseUser(userId);
  };

  const copyShareLink = () => {
    navigator.clipboard.writeText(workspaceId || '');
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Sync state with auth
  useEffect(() => {
    if (!currentUser && appState !== AppState.LANDING) {
      setAppState(AppState.LANDING);
    }
  }, [currentUser, appState]);

  // Sync own profiles to collaborators if we are the owner
  useEffect(() => {
    if (workspaceId && isOwner && collabServiceRef.current) {
      collabServiceRef.current.sync(profiles);
    }
  }, [profiles, workspaceId, isOwner]);

  // Track Mouse for Cursors
  useEffect(() => {
    if (!workspaceId || !currentUser || isPaused) return;

    let lastUpdate = 0;
    const throttleMs = 50; // 20fps for cursors

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastUpdate < throttleMs) return;
      lastUpdate = now;

      collabServiceRef.current?.sendCursor(
        currentUser.id,
        currentUser.name,
        e.clientX,
        e.clientY
      );
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [workspaceId, currentUser, isPaused]);

  const showNotification = (message: string, type: NotificationType = 'success') => {
    setNotification({ message, type, isVisible: true });
  };

  const closeNotification = () => {
    setNotification(prev => ({ ...prev, isVisible: false }));
  };

  // Auth Handlers
  const handleLoginClick = () => {
    setAuthMode('login');
    setShowAuthModal(true);
  };

  const handleSignUpClick = () => {
    setAuthMode('signup');
    setShowAuthModal(true);
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setShowAuthModal(false);
    setAppState(AppState.DASHBOARD);
    showNotification(`Welcome back, ${user.name}!`, 'success');
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setAppState(AppState.LANDING);
    showNotification("Logged out successfully", 'info');
  };

  const refreshProfiles = async () => {
    const data = await getProfiles();
    setProfiles(data);
    if (workspaceId && isOwner && collabServiceRef.current) {
      collabServiceRef.current.sync(data);
    }
  };

  // Navigation Handlers
  const handleGoToDashboard = async () => {
    if (!currentUser) return;
    setAppState(AppState.DASHBOARD);
    setPlans(null);
    setSelectedProfile(null);
    setErrorMsg(null);
    setInputFormData(null);
    // Refresh profiles from storage
    await refreshProfiles();
  };

  const handleCreateProfile = () => {
    setEditingProfile(undefined);
    setAppState(AppState.PROFILE_EDITOR);
  };

  const handleEditProfile = (profile: ParticipantProfile) => {
    setEditingProfile(profile);
    setAppState(AppState.PROFILE_EDITOR);
  };
  
  const handleOpenDetail = (profile: ParticipantProfile) => {
    setSelectedProfile(profile);
    setAppState(AppState.PARTICIPANT_DETAIL);
  };

  const handleDeleteProfile = async (id: string) => {
    try {
      await deleteProfile(id);
      showNotification("Profile deleted successfully", 'success');
      await refreshProfiles();
      handleGoToDashboard();
    } catch (e) {
      showNotification("Failed to delete profile", 'error');
    }
  };

  const handleGenerateFromProfile = (profile: ParticipantProfile) => {
    setSelectedProfile(profile);
    setInputFormData({
        participant: { 
            name: profile.name, 
            age: profile.age, 
            disorders: profile.disorders, 
            personalityType: profile.personalityType 
        },
        time: { startTime: '12:00', endTime: '15:00' },
        hobbies: profile.hobbies,
        boundaries: profile.boundaries,
        mode: 'basic',
        focusArea: 'general'
    });
    setAppState(AppState.INPUT);
  };

  const handleQuickPlan = () => {
    setSelectedProfile(null);
    if (!inputFormData) {
        setInputFormData({
            participant: { name: '', age: '' },
            time: { startTime: '12:00', endTime: '15:00' },
            hobbies: [],
            boundaries: [],
            mode: 'basic',
            focusArea: 'general'
        });
    }
    setAppState(AppState.INPUT);
  };
  
  const handleProfileUpdate = async (updatedProfile: ParticipantProfile) => {
    setSelectedProfile(updatedProfile);
    await refreshProfiles();
  };

  const handleProfileSave = async () => {
    setAppState(AppState.DASHBOARD);
    await refreshProfiles();
  };

  const handleFormSubmit = async (
    p: Participant & { disorders?: string[], personalityType?: string },
    t: SupportTime,
    hobbies: string[],
    boundaries: string[],
    mode: PlanMode,
    focus: FocusArea,
    learningStyle?: string,
    subjects?: string[]
  ) => {
    setInputFormData({
        participant: p,
        time: t,
        hobbies,
        boundaries,
        mode,
        focusArea: focus,
        learningStyle: learningStyle as any,
        subjects: subjects as any
    });

    setAppState(AppState.LOADING);
    setParticipant(p);
    setErrorMsg(null);
    
    try {
      const result = await generatePlans(p, t, hobbies, boundaries, mode, focus, learningStyle, subjects);
      setPlans(result);
      setAppState(AppState.RESULTS);
    } catch (error) {
      console.error(error);
      setErrorMsg("Failed to generate plans. Please check your internet connection or try again.");
      setAppState(AppState.ERROR);
    }
  };
  
  const handleBackToInput = () => {
      setAppState(AppState.INPUT);
  };

  const handleLoadDemo = async () => {
    if (createDemoData()) {
      await refreshProfiles();
      showNotification("Demo participant loaded!", 'success');
    }
  };

  if (appState === AppState.LANDING) {
    return (
      <>
        <LandingPage onLogin={handleLoginClick} onSignUp={handleSignUpClick} />
        {showAuthModal && (
          <AuthModal 
            initialMode={authMode} 
            onClose={() => setShowAuthModal(false)} 
            onSuccess={handleAuthSuccess}
          />
        )}
        <Notification 
          message={notification.message}
          type={notification.type}
          isVisible={notification.isVisible}
          onClose={closeNotification}
        />
      </>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col bg-slate-50/50 ${isPrivacyMode ? 'privacy-blur-active' : ''}`}>
      {/* Remote Cursors */}
      {Object.entries(remoteCursors).map(([id, cursor]: [string, { name: string, x: number, y: number }]) => (
        <div 
          key={id}
          className="fixed pointer-events-none z-[100] transition-all duration-100 ease-out"
          style={{ left: cursor.x, top: cursor.y }}
        >
          <div className="relative">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829L0.500002 1.19841L11.7841 12.3673H5.65376Z" fill="#0D9488" stroke="white"/>
            </svg>
            <div className="absolute left-4 top-4 bg-teal-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm whitespace-nowrap">
              {cursor.name}
            </div>
          </div>
        </div>
      ))}

      {/* Styles for Privacy Mode */}
      <style>{`
        .privacy-blur-active main {
          filter: blur(8px);
          pointer-events: none;
          user-select: none;
        }
      `}</style>

      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleGoToDashboard}>
            <div className="bg-teal-600 p-1.5 rounded-lg text-white">
              <Sparkles size={20} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">NDIS Auto Plan Maker</h1>
          </div>
          
          {workspaceId && (isViewingShared || Object.keys(activeUsers).length > 1) && (
            <div className="flex-grow flex justify-center">
              <button 
                onClick={handleToggleDashboard}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all ${
                  isViewingShared 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isViewingShared ? (
                  <><LayoutDashboard size={16} /> Return to Your Dashboard</>
                ) : (
                  <><Users size={16} /> View Shared Dashboard</>
                )}
              </button>
            </div>
          )}

          <div className="flex items-center gap-4">
             {/* Sync Indicator */}
             {workspaceId && Object.keys(activeUsers).length > 1 && (
               <div className="flex items-center -space-x-2 mr-2">
                 {Object.entries(activeUsers)
                   .filter(([id]) => id !== currentUser?.id)
                   .map(([id, name]: [string, string]) => (
                   <div 
                     key={id} 
                     className="w-8 h-8 rounded-full bg-teal-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-teal-700 uppercase"
                     title={name}
                   >
                     {name.charAt(0)}
                   </div>
                 ))}
                 <div className="flex items-center gap-2 px-3 py-1.5 bg-teal-50 text-teal-700 rounded-full text-xs font-bold animate-pulse ml-4">
                   <Users size={14} /> Live
                 </div>
               </div>
             )}

             {/* Share Button */}
             <button
               onClick={handleShare}
               className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-full text-sm font-bold transition-all"
             >
               <Share2 size={16} /> {workspaceId ? 'Manage' : 'Share'}
             </button>

             {/* Privacy Toggle */}
             <button
               onClick={() => setIsPrivacyMode(!isPrivacyMode)}
               className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold transition-all ${
                 isPrivacyMode ? 'bg-rose-100 text-rose-700 ring-2 ring-rose-500' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
               }`}
             >
               {isPrivacyMode ? <><EyeOff size={16}/> Hidden</> : <><Eye size={16}/> Visible</>}
             </button>

             <button 
               onClick={handleGoToDashboard} 
               className={`hidden sm:flex items-center gap-1 hover:text-teal-600 transition-colors ${appState === AppState.DASHBOARD ? 'text-teal-600 font-bold' : 'text-slate-500'}`}
             >
               <LayoutDashboard size={16} /> Dashboard
             </button>

             {/* User Profile / Logout */}
             <div className="h-8 w-px bg-slate-200 mx-1 hidden sm:block"></div>
             <div className="flex items-center gap-3 pl-2">
                <div className="hidden md:block text-right">
                   <p className="text-xs font-bold text-slate-800 leading-none">{currentUser?.name}</p>
                   <p className="text-[10px] text-slate-400 mt-1">Support Professional</p>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-all"
                  title="Log Out"
                >
                  <LogOut size={20} />
                </button>
             </div>
          </div>
        </div>
      </nav>

      {/* Connection Confirmation Modal */}
      {pendingConnection && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-8 animate-in zoom-in-95 duration-200 text-center">
            <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4 text-teal-600">
              <Users size={32} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Connect to Workspace?</h2>
            <p className="text-slate-500 mb-8">
              You are about to connect to <span className="font-bold text-slate-800">{pendingConnection.ownerName}</span>'s shared dashboard.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setPendingConnection(null)}
                className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={confirmConnection}
                className="flex-1 py-3 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/20"
              >
                Connect
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">Workspace Access</h2>
              <button onClick={() => setShowShareModal(false)} className="text-slate-400 hover:text-slate-600">
                <EyeOff size={24} />
              </button>
            </div>
            
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <p className="text-xs font-bold text-slate-400 uppercase">Connection Code</p>
                {isOwner && (
                  <button 
                    onClick={handleManualSync}
                    className="text-[10px] font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1"
                  >
                    <Sparkles size={12} /> Force Sync
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 p-4 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl relative group">
                <span className="text-3xl font-mono font-bold text-teal-600 tracking-widest flex-grow text-center">
                  {workspaceId}
                </span>
                <button 
                  onClick={copyShareLink}
                  className="absolute right-4 p-2 bg-white shadow-sm border border-slate-100 rounded-lg text-slate-400 hover:text-teal-600 transition-colors"
                >
                  {copySuccess ? <Check size={20} className="text-teal-600" /> : <LinkIcon size={20} />}
                </button>
              </div>
              <p className="mt-3 text-center text-sm text-slate-500">
                Share this 6-digit code with colleagues to collaborate.
              </p>
            </div>

            {Object.keys(activeUsers).length > 0 && (
              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-400 uppercase">Active Collaborators</p>
                <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                  {Object.entries(activeUsers).map(([id, name]: [string, string]) => (
                    <div key={id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-xs font-bold text-teal-700">
                          {name.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-700 text-sm">{name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleTogglePause(id)}
                          className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                          title="Pause Visibility"
                        >
                          <EyeOff size={18} />
                        </button>
                        <button 
                          onClick={() => handleKickUser(id)}
                          className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Remove Permanently"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <button 
              onClick={() => setShowShareModal(false)}
              className="w-full mt-8 py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow p-4 sm:p-6 lg:p-8 transition-all duration-500">
        
        {appState === AppState.DASHBOARD && (
          <ParticipantDashboard 
            profiles={isViewingShared ? sharedProfiles : profiles}
            onCreateProfile={handleCreateProfile}
            onEditProfile={handleEditProfile}
            onGeneratePlan={handleGenerateFromProfile}
            onQuickPlan={handleQuickPlan}
            showNotification={showNotification}
            onOpenDetail={handleOpenDetail}
            onDeleteProfile={handleDeleteProfile}
            onLoadDemo={handleLoadDemo}
            isSharedView={isViewingShared}
          />
        )}
        
        {appState === AppState.PARTICIPANT_DETAIL && selectedProfile && (
          <ParticipantDetail 
            profile={selectedProfile}
            onBack={handleGoToDashboard}
            onGeneratePlan={handleGenerateFromProfile}
            showNotification={showNotification}
            onUpdateProfile={handleProfileUpdate}
            onDeleteProfile={handleDeleteProfile}
          />
        )}

        {appState === AppState.PROFILE_EDITOR && (
          <ProfileForm 
            initialData={editingProfile}
            onSave={handleProfileSave}
            onCancel={handleGoToDashboard}
            showNotification={showNotification}
          />
        )}

        {(appState === AppState.INPUT || appState === AppState.LOADING) && (
          <InputForm 
            initialValues={selectedProfile}
            savedData={inputFormData}
            onSubmit={handleFormSubmit} 
            onCancel={selectedProfile ? () => handleOpenDetail(selectedProfile) : handleGoToDashboard}
            isLoading={appState === AppState.LOADING} 
          />
        )}

        {appState === AppState.RESULTS && plans && (
          <PlanDisplay 
            plans={plans} 
            participant={participant} 
            profileId={selectedProfile?.id}
            onReset={selectedProfile ? () => handleGenerateFromProfile(selectedProfile) : handleQuickPlan} 
          />
        )}

        {appState === AppState.ERROR && (
          <div className="max-w-md mx-auto mt-20 text-center">
             <div className="bg-rose-50 text-rose-600 p-6 rounded-xl border border-rose-100">
               <h3 className="text-lg font-bold mb-2">Oops! Something went wrong.</h3>
               <p className="mb-4">{errorMsg}</p>
               <button 
                 onClick={() => setAppState(AppState.INPUT)}
                 className="bg-white border border-rose-200 text-rose-600 px-4 py-2 rounded-lg font-medium hover:bg-rose-50 transition-colors"
               >
                 Try Again
               </button>
             </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 no-print">
        <div className="max-w-6xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} NDIS Auto Plan Maker. Designed for support professionals.</p>
          <p className="mt-2 text-xs">This tool assists in planning but does not replace professional judgment. Always prioritize participant safety.</p>
        </div>
      </footer>

      {/* Global Notification */}
      <Notification 
        message={notification.message}
        type={notification.type}
        isVisible={notification.isVisible}
        onClose={closeNotification}
      />
    </div>
  );
};

export default App;
