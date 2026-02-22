import React, { useState, useRef } from 'react';
import { User, Heart, Ban, Save, ArrowLeft, Camera } from 'lucide-react';
import { DynamicList } from './DynamicList';
import { ParticipantProfile } from '../types';
import { fileToBase64, saveProfile } from '../services/storageService';

interface ProfileFormProps {
  initialData?: ParticipantProfile;
  onSave: () => void;
  onCancel: () => void;
  showNotification: (msg: string, type: 'success' | 'error') => void;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({ initialData, onSave, onCancel, showNotification }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [age, setAge] = useState<number | ''>(initialData?.age || '');
  const [hobbies, setHobbies] = useState<string[]>(initialData?.hobbies || []);
  const [boundaries, setBoundaries] = useState<string[]>(initialData?.boundaries || []);
  const [disorders, setDisorders] = useState<string[]>(initialData?.disorders || []);
  const [personalityType, setPersonalityType] = useState<string>(initialData?.personalityType || '');
  const [avatar, setAvatar] = useState<string | undefined>(initialData?.avatar);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500000) { // 500KB limit
        showNotification("Image too large. Please use an image under 500KB.", 'error');
        return;
      }
      try {
        const base64 = await fileToBase64(file);
        setAvatar(base64);
        showNotification("Photo uploaded successfully", 'success');
      } catch (err) {
        console.error("Error reading file", err);
        showNotification("Failed to upload photo", 'error');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !age) {
      showNotification("Please enter Name and Age.", 'error');
      return;
    }

    const now = Date.now();
    const profile: ParticipantProfile = {
      id: initialData?.id || crypto.randomUUID(),
      name,
      age,
      hobbies,
      boundaries,
      disorders,
      personalityType,
      avatar,
      goals: initialData?.goals || [],
      shiftNotes: initialData?.shiftNotes || [],
      incidents: initialData?.incidents || [],
      createdAt: initialData?.createdAt || now,
      updatedAt: now
    };

    try {
      await saveProfile(profile);
      showNotification(initialData ? "Profile updated successfully" : "Profile created successfully", 'success');
      onSave();
    } catch (e) {
      showNotification("Failed to save profile. Storage might be full.", 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fadeIn">
      <div className="mb-6">
        <button 
          onClick={onCancel}
          className="flex items-center text-slate-500 hover:text-teal-600 transition-colors"
        >
          <ArrowLeft size={20} className="mr-1" /> Back to Dashboard
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-slate-800 p-6 text-white text-center">
          <h2 className="text-2xl font-bold mb-2">{initialData ? 'Edit Profile' : 'New Participant Profile'}</h2>
          <p className="text-slate-300">Save details for quick plan generation later.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          
          {/* Profile Picture */}
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div className={`w-32 h-32 rounded-full border-4 border-slate-100 shadow-inner flex items-center justify-center overflow-hidden bg-slate-50 transition-transform group-hover:scale-105`}>
                {avatar ? (
                  <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={48} className="text-slate-300" />
                )}
              </div>
              <div className="absolute bottom-0 right-0 bg-teal-600 text-white p-2 rounded-full shadow-lg group-hover:bg-teal-700 transition-colors">
                <Camera size={18} />
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
            <p className="text-xs text-slate-400">Click to upload photo (Max 500KB)</p>
          </div>

          {/* Basic Info */}
          <section className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Participant Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Sarah"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Age</label>
              <input
                type="number"
                required
                min="1"
                max="100"
                value={age}
                onChange={e => setAge(e.target.value === '' ? '' : parseInt(e.target.value))}
                placeholder="e.g. 25"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">Personality Type (Optional)</label>
              <input
                type="text"
                value={personalityType}
                onChange={e => setPersonalityType(e.target.value)}
                placeholder="e.g. Introverted, Energetic, Sensory-seeking"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
              />
            </div>
          </section>

          {/* Disorders / Conditions */}
          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-100">
              <Ban className="text-indigo-500" /> Diagnosis / Conditions
            </h3>
            <DynamicList
              items={disorders}
              setItems={setDisorders}
              placeholder="e.g. Autism Spectrum Disorder, ADHD, Anxiety..."
              buttonLabel="Add Condition"
              colorTheme="indigo"
            />
          </section>

          {/* Hobbies */}
          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-100">
              <Heart className="text-teal-500" /> Hobbies & Interests
            </h3>
            <DynamicList
              items={hobbies}
              setItems={setHobbies}
              placeholder="e.g. Drawing, Football, Music..."
              buttonLabel="Add Hobby"
              colorTheme="blue"
            />
          </section>

          {/* Boundaries */}
          <section>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-100">
              <Ban className="text-rose-500" /> Boundaries / Dislikes
            </h3>
            <DynamicList
              items={boundaries}
              setItems={setBoundaries}
              placeholder="e.g. Loud noises, Spicy food..."
              buttonLabel="Add Boundary"
              colorTheme="red"
            />
          </section>

          <div className="pt-4 flex gap-4">
             <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-4 rounded-xl border border-slate-300 text-slate-600 font-bold hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Save size={20} /> Save Profile
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};