import React from 'react';
import { GeneratedPlans, Participant } from '../types';
import { PlanCard } from './PlanCard';
import { ArrowLeft } from 'lucide-react';

interface PlanDisplayProps {
  plans: GeneratedPlans;
  participant: Participant;
  profileId?: string;
  onReset: () => void;
}

export const PlanDisplay: React.FC<PlanDisplayProps> = ({ plans, participant, profileId, onReset }) => {
  const currentDate = new Date().toLocaleDateString('en-AU', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn">
      
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 no-print">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Generated Activity Plans</h2>
          <p className="text-slate-500 mt-1">Ready for {participant.name || 'the participant'}</p>
        </div>
        <button 
          onClick={onReset}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-teal-600 font-medium transition-colors shadow-sm"
        >
          <ArrowLeft size={18} /> Create New Plan
        </button>
      </div>

      <div className="space-y-10">
        {plans.plans.map((plan, index) => (
          <div key={plan.id || index} className="print:break-after-page last:print:break-after-auto">
            <div className="flex items-center gap-3 mb-4 no-print">
               <div className="h-8 w-8 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold">
                 {index + 1}
               </div>
               <span className="text-lg font-semibold text-slate-600">Option {index + 1}</span>
            </div>
            <PlanCard 
              plan={plan} 
              participantName={participant.name || 'Participant'} 
              participantAge={participant.age}
              profileId={profileId}
              date={currentDate}
            />
          </div>
        ))}
      </div>

      <div className="mt-12 text-center no-print">
        <p className="text-slate-400 text-sm mb-4">Need changes? You can edit the inputs and regenerate.</p>
        <button 
          onClick={onReset}
          className="text-teal-600 hover:text-teal-700 font-medium underline underline-offset-4"
        >
          Go Back & Edit
        </button>
      </div>
    </div>
  );
};