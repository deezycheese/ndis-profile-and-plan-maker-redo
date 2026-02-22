import React, { useState } from 'react';
import { Timetable, ShiftNote } from '../types';
import { Download, Printer, Clock, Target, AlertTriangle, Zap, CheckCircle2, List, DollarSign, Sparkles, Save, MessageSquare, X, Edit3 } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMMON_NDIS_ITEMS } from '../data/ndisReference';
import { regenerateActivity } from '../services/geminiService';
import { getProfileById, updateParticipantData } from '../services/storageService';

interface PlanCardProps {
  plan: Timetable;
  participantName: string;
  participantAge: number | '';
  profileId?: string;
  date: string;
}

export const PlanCard: React.FC<PlanCardProps> = ({ plan, participantName, participantAge, profileId, date }) => {
  const [localPlan, setLocalPlan] = useState(plan);
  const [editingActivityIndex, setEditingActivityIndex] = useState<number | null>(null);
  const [regenerateInstruction, setRegenerateInstruction] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);

  React.useEffect(() => {
    setLocalPlan(plan);
  }, [plan]);

  const isProfessional = !!localPlan.focusAreas;
  const isSchool = !!localPlan.learningType;
  const isDetailed = isProfessional || isSchool;

  // Helper to calculate duration in hours from "HH:MM - HH:MM" string
  const calculateDuration = (timeStr: string): number => {
    try {
      const parts = timeStr.split('-').map(s => s.trim());
      if (parts.length !== 2) return 0;
      
      const [start, end] = parts.map(t => {
        const [h, m] = t.split(':').map(Number);
        return h + m / 60;
      });
      
      let duration = end - start;
      if (duration < 0) duration += 24; // Handle overnight? Unlikely for day shifts but good practice
      return duration;
    } catch (e) {
      return 0;
    }
  };

  // Calculate Total Cost Estimate
  const standardRate = COMMON_NDIS_ITEMS.find(i => i.code === '04_104_0125_6_1')?.priceLimit || 65.47;
  
  const totalHours = localPlan.schedule.reduce((acc, slot) => acc + calculateDuration(slot.time), 0);
  const totalCost = totalHours * standardRate;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const primaryColor = isSchool ? [217, 119, 6] : isProfessional ? [79, 70, 229] : [13, 148, 136]; // Amber, Indigo or Teal

    // Header
    doc.setFontSize(20);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(isSchool ? "NESA Aligned Learning Plan" : isProfessional ? "NDIS Detailed Session Plan" : "NDIS Activity Plan", 14, 20);

    doc.setFontSize(12);
    doc.setTextColor(60, 60, 60);
    doc.text(`Participant: ${participantName}`, 14, 30);
    doc.text(`Plan Type: ${localPlan.title}`, 14, 36);
    doc.text(`Generated: ${date}`, 14, 42);

    let currentY = 50;
    
    // School Metadata
    if (isSchool) {
        doc.setFontSize(14);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text(`Learning Style: ${localPlan.learningType}`, 14, currentY);
        currentY += 8;
    }

    // Professional/School Metadata for PDF
    if (isDetailed) {
        // Goals
        if (localPlan.goals && localPlan.goals.length > 0) {
            doc.setFontSize(14);
            doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
            doc.text(isSchool ? "Educational Goals:" : "Developmental Goals:", 14, currentY);
            currentY += 6;
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);
            localPlan.goals.forEach(goal => {
                doc.text(`- ${goal}`, 14, currentY);
                currentY += 5;
            });
            currentY += 4;
        }

        // Risk
        if (localPlan.riskManagement && localPlan.riskManagement.length > 0) {
            doc.setFontSize(14);
            doc.setTextColor(220, 38, 38); // Red
            doc.text("Risk & Safety:", 14, currentY);
            currentY += 6;
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);
            localPlan.riskManagement.forEach(risk => {
                doc.text(`! ${risk}`, 14, currentY);
                currentY += 5;
            });
            currentY += 4;
        }
    }

    // Table
    if (isDetailed) {
        const tableData = localPlan.schedule.map(slot => [
            slot.time, 
            slot.activity, 
            isSchool ? (slot.nesaOutcome || '') : (slot.purpose || ''), 
            slot.supportStrategy || '', 
            slot.outcomeGoal || '',
            slot.userNotes || '' // Include notes in PDF
        ]);

        autoTable(doc, {
          startY: currentY,
          head: [['Time', 'Activity', isSchool ? 'NESA Outcome' : 'Purpose', 'Strategy', 'Outcome', 'Notes']],
          body: tableData,
          theme: 'grid',
          headStyles: { fillColor: primaryColor as [number, number, number] },
          columnStyles: {
             0: { cellWidth: 20 },
             1: { cellWidth: 30 },
             2: { cellWidth: 30 },
             3: { cellWidth: 40 },
             4: { cellWidth: 35 },
             5: { cellWidth: 35 },
          },
          styles: { fontSize: 8, overflow: 'linebreak' }
        });
    } else {
        const tableData = localPlan.schedule.map(slot => [slot.time, slot.activity, slot.notes, slot.userNotes || '']);

        autoTable(doc, {
          startY: currentY,
          head: [['Time', 'Activity', 'Description', 'Notes']],
          body: tableData,
          theme: 'grid',
          headStyles: { fillColor: [13, 148, 136] }, // teal-600
        });
    }

    // Cost Summary in PDF
    // @ts-ignore
    let finalY = (doc as any).lastAutoTable.finalY + 10;
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text("Funding Estimate:", 14, finalY);
    finalY += 6;
    doc.setFontSize(10);
    doc.text(`Total Support Hours: ${totalHours.toFixed(2)} hrs`, 14, finalY);
    finalY += 5;
    doc.text(`Estimated Cost (Standard Rate): $${totalCost.toFixed(2)}`, 14, finalY);
    finalY += 5;
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("* Based on NDIS Line Item 04_104_0125_6_1 (Access Community Social and Rec Activities)", 14, finalY);


    // Add Post Session Notes Area to PDF if professional
    if (isProfessional) {
        finalY += 15;
        doc.setFontSize(12);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("Post Session Notes:", 14, finalY);
        doc.setDrawColor(200, 200, 200);
        doc.rect(14, finalY + 5, 180, 50); // Box for writing
    }

    doc.save(`${participantName.replace(/\s+/g, '_')}_${localPlan.theme}_plan.pdf`);
  };

  const handleNoteChange = (index: number, note: string) => {
    const newSchedule = [...localPlan.schedule];
    newSchedule[index] = { ...newSchedule[index], userNotes: note };
    setLocalPlan({ ...localPlan, schedule: newSchedule });
  };

  const handleRegenerate = async () => {
    if (editingActivityIndex === null) return;
    setIsRegenerating(true);
    try {
        const currentSlot = localPlan.schedule[editingActivityIndex];
        const newSlot = await regenerateActivity(
            currentSlot, 
            { name: participantName, age: participantAge }, 
            regenerateInstruction
        );
        
        const newSchedule = [...localPlan.schedule];
        newSchedule[editingActivityIndex] = newSlot;
        setLocalPlan({ ...localPlan, schedule: newSchedule });
        setEditingActivityIndex(null);
        setRegenerateInstruction('');
    } catch (e) {
        alert("Failed to regenerate activity. Please try again.");
    } finally {
        setIsRegenerating(false);
    }
  };

  const handleSaveLog = async () => {
      if (!profileId) {
          alert("Please create a profile first to save logs.");
          return;
      }
      
      try {
        const currentProfile = await getProfileById(profileId);
        if (!currentProfile) {
            alert("Profile not found.");
            return;
        }

        const note: ShiftNote = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            startTime: localPlan.schedule[0].time.split('-')[0].trim(),
            endTime: localPlan.schedule[localPlan.schedule.length - 1].time.split('-')[1]?.trim() || '',
            moodStart: 'neutral',
            moodEnd: 'neutral',
            activitiesCompleted: localPlan.schedule.map(s => s.activity),
            goalsWorkedOn: [],
            notes: localPlan.schedule.map(s => s.userNotes ? `[${s.time}] ${s.activity}: ${s.userNotes}` : '').filter(Boolean).join('\n\n'),
            expenses: [],
            kilometers: 0,
            createdAt: Date.now()
        };

        const updatedNotes = [note, ...(currentProfile.shiftNotes || [])];
        await updateParticipantData(profileId, { shiftNotes: updatedNotes });
        alert("Session log saved to profile!");
      } catch (e) {
        alert("Failed to save session log.");
      }
  };

  const getThemeColor = (theme: string) => {
    switch (theme) {
      case 'calm': return 'bg-sky-50 border-sky-200 text-sky-900';
      case 'active': return 'bg-orange-50 border-orange-200 text-orange-900';
      default: return 'bg-teal-50 border-teal-200 text-teal-900';
    }
  };

  const getHeaderColor = (theme: string) => {
    if (isSchool) return 'bg-amber-600';
    if (isProfessional) return 'bg-indigo-600';

    switch (theme) {
      case 'calm': return 'bg-sky-600';
      case 'active': return 'bg-orange-500';
      default: return 'bg-teal-600';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden mb-8 break-inside-avoid print:shadow-none print:border-black">
      {/* Card Header */}
      <div className={`${getHeaderColor(localPlan.theme)} p-4 text-white flex justify-between items-center print:bg-slate-800 print:text-black`}>
        <div>
          <h3 className="text-xl font-bold">{localPlan.title}</h3>
          <p className="text-white/90 text-sm print:text-slate-600">{localPlan.description}</p>
        </div>
        <div className="flex gap-2 no-print">
          {profileId && (
              <button 
                onClick={handleSaveLog}
                className="flex items-center gap-2 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors font-medium text-sm"
                title="Save to Shift Log"
              >
                <Save size={18} /> <span className="hidden sm:inline">Save Log</span>
              </button>
          )}
          <button 
            onClick={handleDownloadPDF}
            className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            title="Download PDF"
          >
            <Download size={20} />
          </button>
          <button 
            onClick={handlePrint}
            className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            title="Print"
          >
            <Printer size={20} />
          </button>
        </div>
      </div>

      {/* Professional/School Metadata Section */}
      {isDetailed && (
        <div className="bg-slate-50 border-b border-slate-100 p-6 grid md:grid-cols-2 gap-6 print:grid-cols-2">
            
            {/* Session Overview */}
            <div className="space-y-4">
                <h4 className={`font-bold text-slate-800 flex items-center gap-2`}>
                    <Target size={18} className={isSchool ? "text-amber-600" : "text-indigo-600"}/> 
                    {isSchool ? "Learning Overview" : "Session Overview"}
                </h4>
                
                <div className="flex flex-wrap gap-2">
                    {localPlan.focusAreas?.map((area, i) => (
                        <span key={i} className={`px-2 py-1 text-xs font-semibold rounded-md border ${isSchool ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-indigo-100 text-indigo-800 border-indigo-200'}`}>
                            {area}
                        </span>
                    ))}
                </div>

                {isSchool && localPlan.learningType && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Zap size={16} className="text-amber-500" />
                        <span className="font-medium">Learning Style:</span> {localPlan.learningType}
                    </div>
                )}

                {!isSchool && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Zap size={16} className="text-amber-500" />
                        <span className="font-medium">Energy Level:</span> {localPlan.energyLevel}
                    </div>
                )}

                {localPlan.goals && (
                    <div className="mt-2">
                         <p className="font-semibold text-sm text-slate-700 mb-1">{isSchool ? "Educational Goals:" : "Developmental Goals:"}</p>
                         <ul className="text-sm text-slate-600 space-y-1">
                            {localPlan.goals.map((goal, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <CheckCircle2 size={14} className="mt-0.5 text-teal-500 shrink-0" /> {goal}
                                </li>
                            ))}
                         </ul>
                    </div>
                )}
            </div>

            {/* Risk Awareness */}
            <div>
                <h4 className="font-bold text-rose-700 flex items-center gap-2 mb-3"><AlertTriangle size={18} /> Risk & Safety</h4>
                <div className="bg-rose-50 border border-rose-100 rounded-lg p-3">
                    {localPlan.riskManagement && localPlan.riskManagement.length > 0 ? (
                        <ul className="text-sm text-rose-800 space-y-2">
                            {localPlan.riskManagement.map((risk, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                                    {risk}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-slate-500 italic">No specific risks noted. Standard safety protocols apply.</p>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* Card Body (Schedule) */}
      <div className="p-6">
        <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><List size={18} /> {isSchool ? "Lesson Plan" : "Session Schedule"}</h4>
        <div className="space-y-0">
          {localPlan.schedule.map((slot, idx) => (
            <div 
              key={idx} 
              className={`flex flex-col border-b border-slate-100 last:border-0 py-6 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'} print:border-b-black break-inside-avoid relative group`}
            >
              <div className={`flex flex-col ${isDetailed ? 'gap-4' : 'sm:flex-row gap-2'}`}>
                  {isDetailed ? (
                      // Professional/School Row Layout
                      <div className="grid md:grid-cols-12 gap-4 w-full">
                          {/* Time & Title */}
                          <div className="md:col-span-3">
                              <div className={`flex items-center gap-2 font-bold ${isSchool ? 'text-amber-600' : 'text-indigo-600'}`}>
                                  <Clock size={16} /> {slot.time}
                              </div>
                              <h4 className="font-bold text-slate-800 text-lg mt-1">{slot.activity}</h4>
                              {isSchool && slot.nesaOutcome && (
                                  <div className="mt-2 text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded inline-block">
                                      NESA: {slot.nesaOutcome}
                                  </div>
                              )}
                          </div>

                          {/* Details */}
                          <div className="md:col-span-9 grid sm:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                  <div>
                                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{isSchool ? "Objective" : "Purpose"}</span>
                                      <p className="text-sm text-slate-700">{slot.purpose}</p>
                                  </div>
                                  <div>
                                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Support Strategy</span>
                                      <p className="text-sm text-slate-700">{slot.supportStrategy}</p>
                                  </div>
                              </div>
                              <div className="space-y-2">
                                  <div>
                                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Materials</span>
                                      <p className="text-sm text-slate-700">{slot.materials?.join(', ')}</p>
                                  </div>
                                  <div>
                                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Outcome Goal</span>
                                      <p className="text-sm text-emerald-700 font-medium">{slot.outcomeGoal}</p>
                                  </div>
                              </div>
                          </div>
                      </div>
                  ) : (
                      // Basic Row Layout
                      <>
                        <div className="w-full sm:w-40 flex items-start gap-2 text-slate-600 font-semibold mb-2 sm:mb-0">
                            <Clock size={16} className="mt-1 text-teal-500 print:text-black" />
                            {slot.time}
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-slate-800 text-lg mb-1">{slot.activity}</h4>
                            <p className="text-slate-500 text-sm italic">{slot.notes}</p>
                        </div>
                      </>
                  )}
                  
                  {/* Regenerate Button */}
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity no-print">
                      <button 
                        onClick={() => setEditingActivityIndex(idx)}
                        className="p-2 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 shadow-sm"
                        title="Regenerate this activity"
                      >
                          <Sparkles size={16} />
                      </button>
                  </div>
              </div>

              {/* Activity Notes Section */}
              <div className="mt-4 pt-4 border-t border-slate-100/50 no-print">
                  <div className="bg-yellow-50/50 border border-yellow-100 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-2 text-yellow-700 font-bold text-xs uppercase tracking-wider">
                          <Edit3 size={12} /> Activity Notes
                      </div>
                      <div className="flex gap-2">
                          <textarea 
                            className="flex-grow bg-white border border-yellow-200 rounded-md p-2 text-sm text-slate-700 focus:ring-2 focus:ring-yellow-400 outline-none resize-none h-16"
                            placeholder="Add observations, incidents or instructions..."
                            value={slot.userNotes || ''}
                            onChange={(e) => handleNoteChange(idx, e.target.value)}
                          />
                          <button 
                            className="bg-indigo-100 text-indigo-700 px-3 rounded-md font-bold text-xs hover:bg-indigo-200 transition-colors flex flex-col items-center justify-center gap-1 w-20 shrink-0"
                            title="Notes are saved to the plan automatically. Click 'Save Log' at the top to commit to history."
                          >
                              <Save size={16} />
                              <span>Saved</span>
                          </button>
                      </div>
                  </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cost Estimate Footer */}
      <div className="bg-slate-100 p-4 border-t border-slate-200 flex justify-between items-center print:bg-white print:border-t-2 print:border-black">
         <div className="flex items-center gap-2 text-slate-600">
            <DollarSign size={18} />
            <span className="text-sm font-medium">Estimated Cost (Standard Rate):</span>
         </div>
         <div className="text-right">
            <p className="text-lg font-bold text-slate-800">${totalCost.toFixed(2)}</p>
            <p className="text-xs text-slate-500">{totalHours.toFixed(2)} hrs @ ${standardRate}/hr</p>
         </div>
      </div>

      {/* Post Session Notes (Professional Only) */}
      {isProfessional && (
          <div className="bg-slate-50 border-t border-slate-100 p-6 print:bg-white print:border-t-2 print:border-black">
              <h4 className="font-bold text-slate-800 mb-2">Post Session Notes</h4>
              <p className="text-xs text-slate-500 mb-2 no-print">Use this space to record observations after the shift.</p>
              <textarea 
                className="w-full h-32 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none print:border-black print:border"
                placeholder="Enter notes about participant engagement, incidents, or achievements..."
              ></textarea>
          </div>
      )}

      {/* Regeneration Modal */}
      {editingActivityIndex !== null && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in-95">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                          <Sparkles className="text-indigo-600" size={20} /> Regenerate Activity
                      </h3>
                      <button onClick={() => setEditingActivityIndex(null)} className="text-slate-400 hover:text-slate-600">
                          <X size={20} />
                      </button>
                  </div>
                  
                  <div className="bg-slate-50 p-3 rounded-lg mb-4 text-sm text-slate-600">
                      <span className="font-bold">Current:</span> {localPlan.schedule[editingActivityIndex].activity}
                  </div>

                  <label className="block text-sm font-medium text-slate-700 mb-2">
                      How should we change this?
                  </label>
                  <textarea 
                      className="w-full border border-slate-300 rounded-lg p-3 h-24 focus:ring-2 focus:ring-indigo-500 outline-none resize-none mb-4"
                      placeholder="e.g., 'Make it more sensory friendly', 'Use less equipment', 'Something shorter'"
                      value={regenerateInstruction}
                      onChange={(e) => setRegenerateInstruction(e.target.value)}
                      autoFocus
                  />

                  <div className="flex justify-end gap-2">
                      <button 
                          onClick={() => setEditingActivityIndex(null)}
                          className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
                      >
                          Cancel
                      </button>
                      <button 
                          onClick={handleRegenerate}
                          disabled={!regenerateInstruction.trim() || isRegenerating}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
                      >
                          {isRegenerating ? 'Magic happening...' : 'Regenerate'}
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};