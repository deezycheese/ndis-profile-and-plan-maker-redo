import React from 'react';
import { Sparkles, Shield, Zap, Clock, Target, CheckCircle2, ArrowRight, Users, BookOpen } from 'lucide-react';

interface LandingPageProps {
  onLogin: () => void;
  onSignUp: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onSignUp }) => {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <header className="relative overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#0d9488,transparent_50%)]"></div>
        </div>
        
        <nav className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-teal-500 p-1.5 rounded-lg text-white">
              <Sparkles size={24} />
            </div>
            <span className="text-2xl font-bold tracking-tight">NDIS Auto Plan Maker</span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={onLogin}
              className="px-4 py-2 text-slate-300 hover:text-white font-medium transition-colors"
            >
              Log In
            </button>
            <button 
              onClick={onSignUp}
              className="px-6 py-2 bg-teal-500 hover:bg-teal-400 text-white rounded-full font-bold transition-all shadow-lg shadow-teal-500/20"
            >
              Sign Up
            </button>
          </div>
        </nav>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
            Professional NDIS Plans <br />
            <span className="text-teal-400">Generated in Seconds.</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            The ultimate toolkit for support workers and coordinators. Create curriculum-aligned school plans, detailed professional reports, and structured timetables with ease.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={onSignUp}
              className="w-full sm:w-auto px-8 py-4 bg-teal-500 hover:bg-teal-400 text-white rounded-xl font-bold text-lg transition-all shadow-xl shadow-teal-500/20 flex items-center justify-center gap-2 group"
            >
              Get Started for Free <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          
          <div className="mt-16 flex flex-wrap justify-center gap-8 text-slate-500 font-medium">
            <div className="flex items-center gap-2"><CheckCircle2 size={18} className="text-teal-500" /> NESA Aligned</div>
            <div className="flex items-center gap-2"><CheckCircle2 size={18} className="text-teal-500" /> NDIS Compliant</div>
            <div className="flex items-center gap-2"><CheckCircle2 size={18} className="text-teal-500" /> AI Powered</div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Everything you need to manage support.</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Streamline your workflow and provide better care with our comprehensive suite of tools designed for the NDIS sector.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-xl flex items-center justify-center mb-6">
                <Target size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Smart Plan Generation</h3>
              <p className="text-slate-600 leading-relaxed">
                Generate personalized timetables based on participant hobbies, boundaries, and goals. Choose between Basic, Professional, or School modes.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center mb-6">
                <BookOpen size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">NESA Curriculum Alignment</h3>
              <p className="text-slate-600 leading-relaxed">
                Our School Mode ensures activities align with NESA outcomes, supporting educational development tailored to specific learning styles.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center mb-6">
                <Shield size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Incident & Goal Tracking</h3>
              <p className="text-slate-600 leading-relaxed">
                Maintain detailed records of shift notes, incident reports, and goal progress. All data is securely stored and easily accessible.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 leading-tight">
                Save hours of paperwork <br />
                <span className="text-teal-600">every single week.</span>
              </h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="mt-1 bg-teal-100 text-teal-600 p-1 rounded-full shrink-0">
                    <Zap size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Instant Documentation</h4>
                    <p className="text-slate-600">Transform simple notes into professional, NDIS-ready reports with one click.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="mt-1 bg-teal-100 text-teal-600 p-1 rounded-full shrink-0">
                    <Clock size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Time Management</h4>
                    <p className="text-slate-600">Automated scheduling helps you focus on what matters: the participant.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="mt-1 bg-teal-100 text-teal-600 p-1 rounded-full shrink-0">
                    <Users size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">Participant-Centered</h4>
                    <p className="text-slate-600">Plans are generated specifically for each individual's unique needs and interests.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:w-1/2 bg-slate-100 rounded-3xl p-8 border border-slate-200 shadow-inner">
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
                <div className="bg-teal-600 p-4 text-white flex justify-between items-center">
                  <div className="font-bold">Sample Session Plan</div>
                  <div className="text-xs opacity-80">Professional Mode</div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-100 rounded w-1/2"></div>
                  <div className="pt-4 space-y-2">
                    <div className="flex justify-between">
                      <div className="h-3 bg-slate-100 rounded w-1/4"></div>
                      <div className="h-3 bg-slate-100 rounded w-1/4"></div>
                    </div>
                    <div className="h-20 bg-slate-50 rounded border border-slate-100"></div>
                  </div>
                  <div className="pt-4 space-y-2">
                    <div className="flex justify-between">
                      <div className="h-3 bg-slate-100 rounded w-1/4"></div>
                      <div className="h-3 bg-slate-100 rounded w-1/4"></div>
                    </div>
                    <div className="h-20 bg-slate-50 rounded border border-slate-100"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-teal-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-8">Ready to transform your support planning?</h2>
          <p className="text-xl text-teal-100 mb-10">Join hundreds of support professionals using NDIS Auto Plan Maker to provide better, more structured care.</p>
          <button 
            onClick={onSignUp}
            className="px-10 py-5 bg-white text-teal-600 rounded-2xl font-bold text-xl hover:bg-teal-50 transition-all shadow-2xl shadow-black/20"
          >
            Create Your Free Account
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-500 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="bg-teal-500 p-1 rounded text-white">
              <Sparkles size={16} />
            </div>
            <span className="text-white font-bold">NDIS Auto Plan Maker</span>
          </div>
          <div className="flex gap-8 text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Contact Support</a>
          </div>
          <div className="text-xs">
            © {new Date().getFullYear()} NDIS Auto Plan Maker. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
