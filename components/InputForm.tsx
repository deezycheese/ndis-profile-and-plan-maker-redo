import React, { useState, useEffect } from 'react';
import { User, Clock, Heart, Ban, ArrowRight, Loader2, Info, ArrowLeft, FileText, ListChecks, Target, BookOpen, Brain } from 'lucide-react';
import { DynamicList } from './DynamicList';
import { Participant, SupportTime, ParticipantProfile, PlanMode, FocusArea, InputFormData, LearningStyle, SchoolSubject } from '../types';

interface InputFormProps {
  initialValues?: ParticipantProfile | null;
  savedData?: InputFormData | null;
  onSubmit: (
    participant: Participant, 
    time: SupportTime, 
    hobbies: string[], 
    boundaries: string[], 
    mode: PlanMode, 
    focus: FocusArea,
    learningStyle?: LearningStyle,
    subjects?: SchoolSubject[]
  ) => void;
  onCancel: () => void;
  isLoading: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ initialValues, savedData, onSubmit, onCancel, isLoading }) => {
  const [participant, setParticipant] = useState<Participant>({ 
    name: savedData?.participant.name ?? (initialValues?.name || ''), 
    age: savedData?.participant.age ?? (initialValues?.age || '') 
  });
  const [time, setTime] = useState<SupportTime>(savedData?.time || { startTime: '12:00', endTime: '15:00' });
  const [hobbies, setHobbies] = useState<string[]>(savedData?.hobbies ?? (initialValues?.hobbies || []));
  const [boundaries, setBoundaries] = useState<string[]>(savedData?.boundaries ?? (initialValues?.boundaries || []));
  const [disorders, setDisorders] = useState<string[]>(savedData?.participant.disorders ?? (initialValues?.disorders || []));
  const [personalityType, setPersonalityType] = useState<string>(savedData?.participant.personalityType ?? (initialValues?.personalityType || ''));
  const [totalHours, setTotalHours] = useState<string>('');
  const [mode, setMode] = useState<PlanMode>(savedData?.mode || 'basic');
  const [focusArea, setFocusArea] = useState<FocusArea>(savedData?.focusArea || 'general');
  
  // School Mode State
  const [learningStyle, setLearningStyle] = useState<LearningStyle>(savedData?.learningStyle || 'Mixed');
  const [selectedSubjects, setSelectedSubjects] = useState<SchoolSubject[]>(savedData?.subjects || []);

  // Calculate duration whenever times change
  useEffect(() => {
    if (time.startTime && time.endTime) {
      const start = new Date(`2000-01-01T${time.startTime}`);
      const end = new Date(`2000-01-01T${time.endTime}`);
      
      let diff = end.getTime() - start.getTime();
      if (diff < 0) {
        setTotalHours('End time must be after start time');
        return;
      }
      
      const hours = Math.floor(diff / 1000 / 60 / 60);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      
      let durationString = '';
      if (hours > 0) durationString += `${hours} hr${hours > 1 ? 's' : ''} `;
      if (minutes > 0) durationString += `${minutes} min`;
      
      setTotalHours(durationString.trim() || '0 min');
    }
  }, [time.startTime, time.endTime]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!participant.age) {
        alert("Please enter participant age.");
        return;
    }
    
    onSubmit(
        { ...participant, disorders, personalityType } as any, 
        time, 
        hobbies, 
        boundaries, 
        mode, 
        focusArea,
        learningStyle,
        selectedSubjects
    );
  };

  const focusOptions: { value: FocusArea; label: string; desc: string }[] = [
    { value: 'general', label: 'General / Mixed', desc: 'Well-rounded session' },
    { value: 'independence', label: 'Independence', desc: 'Life skills & tasks' },
    { value: 'social-skills', label: 'Social Skills', desc: 'Communication & play' },
    { value: 'motor-skills', label: 'Motor Skills', desc: 'Coordination & dexterity' },
    { value: 'emotional-regulation', label: 'Emotional Reg', desc: 'Calm & feelings' },
    { value: 'confidence', label: 'Confidence', desc: 'Leadership & expression' },
    { value: 'fitness', label: 'Fitness', desc: 'Movement & exercise' },
  ];

  const learningStyles: { value: LearningStyle; label: string; desc: string }[] = [
    { value: 'Visual', label: 'Visual', desc: 'Images, diagrams, videos' },
    { value: 'Auditory', label: 'Auditory', desc: 'Listening, discussion, music' },
    { value: 'Kinaesthetic', label: 'Kinaesthetic', desc: 'Hands-on, movement, doing' },
    { value: 'Project-Based', label: 'Project-Based', desc: 'Real-world tasks, building' },
    { value: 'Direct Instruction', label: 'Direct', desc: 'Structured teaching, clear steps' },
    { value: 'Mixed', label: 'Mixed', desc: 'Combination of styles' },
  ];

  const subjectsList: SchoolSubject[] = ['Maths', 'English', 'Science', 'HSIE', 'Creative Arts', 'PDHPE', 'Technology', 'Languages'];

  const toggleSubject = (subject: SchoolSubject) => {
    if (selectedSubjects.includes(subject)) {
      setSelectedSubjects(selectedSubjects.filter(s => s !== subject));
    } else {
      setSelectedSubjects([...selectedSubjects, subject]);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <button 
          onClick={onCancel}
          className="flex items-center text-slate-500 hover:text-teal-600 transition-colors"
        >
          <ArrowLeft size={20} className="mr-1" /> Back to Dashboard
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        
        {/* Form Header */}
        <div className="bg-teal-600 p-6 text-white text-center">
          <h2 className="text-2xl font-bold mb-2">{initialValues ? `Plan for ${initialValues.name}` : 'Create New Plan'}</h2>
          <p className="text-teal-100">
            {initialValues ? 'Review details and select support time.' : 'Enter details to generate structured timetables.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-10">
          
          {/* Plan Mode Selection */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
             <div className="flex flex-col sm:flex-row gap-4">
                <button
                  type="button"
                  onClick={() => setMode('basic')}
                  className={`flex-1 p-4 rounded-lg border-2 text-left transition-all ${mode === 'basic' ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                >
                  <div className="flex items-center gap-2 font-bold text-slate-800 mb-1">
                    <ListChecks size={20} className={mode === 'basic' ? 'text-teal-600' : 'text-slate-400'} /> Basic Timetable
                  </div>
                  <p className="text-xs text-slate-500">Simple schedule with times and activities.</p>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('professional')}
                  className={`flex-1 p-4 rounded-lg border-2 text-left transition-all ${mode === 'professional' ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                >
                  <div className="flex items-center gap-2 font-bold text-slate-800 mb-1">
                    <FileText size={20} className={mode === 'professional' ? 'text-indigo-600' : 'text-slate-400'} /> Professional Session Plan
                  </div>
                  <p className="text-xs text-slate-500">Detailed report with goals, strategies, materials.</p>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('school')}
                  className={`flex-1 p-4 rounded-lg border-2 text-left transition-all ${mode === 'school' ? 'border-amber-500 bg-amber-50 ring-1 ring-amber-500' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                >
                  <div className="flex items-center gap-2 font-bold text-slate-800 mb-1">
                    <Target size={20} className={mode === 'school' ? 'text-amber-600' : 'text-slate-400'} /> School / NESA Plan
                  </div>
                  <p className="text-xs text-slate-500">Curriculum aligned, outcome focused, learning styles.</p>
                </button>
             </div>
          </div>

          {/* School Mode Specific Fields */}
          {mode === 'school' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
              {/* Learning Style */}
              <section>
                <h3 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-100">
                  <Brain className="text-amber-500" /> Learning Style Preference
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {learningStyles.map((style) => (
                    <button
                      key={style.value}
                      type="button"
                      onClick={() => setLearningStyle(style.value)}
                      className={`p-3 rounded-lg border text-left transition-all ${
                        learningStyle === style.value 
                          ? 'bg-amber-100 text-amber-900 border-amber-500 ring-1 ring-amber-500 shadow-sm' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-bold text-sm mb-1">{style.label}</div>
                      <div className="text-[10px] text-slate-500">{style.desc}</div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Subjects */}
              <section>
                <h3 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-100">
                  <BookOpen className="text-amber-500" /> Subject Focus (Optional)
                </h3>
                <p className="text-sm text-slate-500 mb-3">Select specific subjects to cover, or leave blank for the generator to choose based on age/needs.</p>
                <div className="flex flex-wrap gap-2">
                  {subjectsList.map((subject) => (
                    <button
                      key={subject}
                      type="button"
                      onClick={() => toggleSubject(subject)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                        selectedSubjects.includes(subject)
                          ? 'bg-amber-500 text-white border-amber-600 shadow-md'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-amber-300 hover:bg-amber-50'
                      }`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
                {selectedSubjects.length === 0 && (
                   <p className="text-xs text-slate-400 mt-2 italic">Generator will select appropriate subjects.</p>
                )}
              </section>
            </div>
          )}

          {/* Focus Selector (Only for Non-School Modes) */}
          {mode !== 'school' && (
            <section>
               <h3 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-100">
                <Target className="text-teal-500" /> Skill Development Focus
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {focusOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFocusArea(opt.value)}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      focusArea === opt.value 
                        ? 'bg-teal-600 text-white border-teal-600 shadow-md transform scale-105' 
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-bold text-sm mb-1">{opt.label}</div>
                    <div className={`text-[10px] ${focusArea === opt.value ? 'text-teal-100' : 'text-slate-400'}`}>{opt.desc}</div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Section A: Participant Info */}
          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-100">
              <User className="text-teal-500" /> Section A: Participant Information
            </h3>
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">First Name (Optional)</label>
                <input
                  type="text"
                  value={participant.name}
                  onChange={e => setParticipant({ ...participant, name: e.target.value })}
                  placeholder="e.g. John"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Age (Required)</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="100"
                  value={participant.age}
                  onChange={e => setParticipant({ ...participant, age: e.target.value === '' ? '' : parseInt(e.target.value) })}
                  placeholder="e.g. 25"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                />
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
               <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Personality Type</label>
                  <input
                    type="text"
                    value={personalityType}
                    onChange={e => setPersonalityType(e.target.value)}
                    placeholder="e.g. Energetic, Sensory-seeking"
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                  />
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Diagnosis / Conditions</label>
                  <DynamicList
                    items={disorders}
                    setItems={setDisorders}
                    placeholder="e.g. ASD, ADHD..."
                    buttonLabel="Add"
                    colorTheme="indigo"
                    compact
                  />
               </div>
            </div>
          </section>

          {/* Section B: Support Time */}
          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-100">
              <Clock className="text-teal-600" /> Section B: Support Time
            </h3>
            <div className="grid md:grid-cols-2 gap-6 items-end">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Start Time</label>
                <input
                  type="time"
                  required
                  value={time.startTime}
                  onChange={e => setTime({ ...time, startTime: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">End Time</label>
                <input
                  type="time"
                  required
                  value={time.endTime}
                  onChange={e => setTime({ ...time, endTime: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                />
              </div>
            </div>
            {totalHours && (
               <div className="mt-3 flex items-center gap-2 text-teal-700 bg-teal-50 p-3 rounded-lg text-sm font-medium">
                 <Info size={18} /> Total Support Duration: {totalHours}
               </div>
            )}
          </section>

          {/* Section C: Hobbies */}
          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-100">
              <Heart className="text-teal-500" /> Section C: Hobbies & Interests
            </h3>
            <p className="text-slate-500 text-sm mb-3">Add items individually. We'll build the plan around these.</p>
            <DynamicList
              items={hobbies}
              setItems={setHobbies}
              placeholder="e.g. Swimming, Lego, Music..."
              buttonLabel="Add Hobby"
              colorTheme="blue"
            />
          </section>

          {/* Section D: Boundaries */}
          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-100">
              <Ban className="text-rose-500" /> Section D: Boundaries / Dislikes
            </h3>
            <p className="text-slate-500 text-sm mb-3">Things to avoid or careful considerations.</p>
            <DynamicList
              items={boundaries}
              setItems={setBoundaries}
              placeholder="e.g. Loud noises, Crowds, Heat..."
              buttonLabel="Add Boundary"
              colorTheme="red"
            />
          </section>

          {/* Submit Action */}
          <div className="pt-6">
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full ${mode === 'professional' ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20' : 'bg-teal-600 hover:bg-teal-700 shadow-teal-600/20'} disabled:bg-slate-300 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-3 text-lg`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" /> Generating Plans...
                </>
              ) : (
                <>
                  Generate {mode === 'professional' ? 'Detailed Session Plans' : mode === 'school' ? 'School / NESA Plans' : 'Activity Plans'} <ArrowRight />
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};