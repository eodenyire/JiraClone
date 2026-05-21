import React, { useState } from 'react';
import { HelpCircle, ChevronRight, X, Sparkles, BookOpen, Layers, CheckCircle } from 'lucide-react';
import { Project } from '../types';

interface KanbanWelcomeOnboardingProps {
  currentProject: Project;
  onComplete: (customName: string, customKey: string) => void;
  onDismiss: () => void;
}

export const KanbanWelcomeOnboarding: React.FC<KanbanWelcomeOnboardingProps> = ({
  currentProject,
  onComplete,
  onDismiss,
}) => {
  const [spaceName, setSpaceName] = useState(currentProject.name || 'My Kanban Space');
  const [familiarity, setFamiliarity] = useState<'not' | 'somewhat' | 'familiar'>('not');
  const [showDocsPopover, setShowDocsPopover] = useState(true);

  // Validate and generate a matching project key
  const getSuggestedKey = (name: string) => {
    const cleaned = name.trim().replace(/[^a-zA-Z\s]/g, '');
    const words = cleaned.split(/\s+/).filter(w => w.length > 0);
    if (words.length >= 3) {
      return (words[0][0] + words[1][0] + words[2][0]).toUpperCase().slice(0, 3);
    } else if (words.length === 2) {
      return (words[0][0] + words[1][0] + 'K').toUpperCase().slice(0, 3);
    } else if (name.length >= 3) {
      return name.substring(0, 3).toUpperCase();
    }
    return 'KAN';
  };

  const handleStart = () => {
    const finalName = spaceName.trim() || 'My Kanban Space';
    const finalKey = getSuggestedKey(finalName);
    onComplete(finalName, finalKey);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
      
      {/* Absolute floating tooltip at right margin matching screenshot */}
      {showDocsPopover && (
        <div 
          className="fixed z-[60] right-6 md:right-12 bottom-20 md:bottom-28 w-[320px] bg-[#172b4d] text-white rounded-xl shadow-2xl p-5 border border-slate-700/50 flex flex-col transition-all duration-300 animate-slide-up"
          id="confluence-docs-onboarding-popover"
        >
          {/* Header row with Title & Dismiss Close button */}
          <div className="flex justify-between items-start gap-3">
            <h4 className="text-sm font-bold leading-snug tracking-tight">
              One place for all your project docs
            </h4>
            <button 
              onClick={() => setShowDocsPopover(false)}
              className="text-slate-400 hover:text-white transition p-0.5 rounded hover:bg-white/10 shrink-0"
              aria-label="Dismiss Info"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive Document Card Illustration */}
          <div className="my-3.5 bg-indigo-950/70 rounded-lg p-3 border border-indigo-900 flex justify-between gap-3 overflow-hidden">
            <div className="space-y-1.5 flex-grow">
              <div className="h-2 w-16 bg-blue-400/40 rounded"></div>
              <div className="h-1.5 w-24 bg-slate-500/30 rounded"></div>
              <div className="h-1.5 w-20 bg-slate-500/30 rounded"></div>
            </div>
            {/* Visual pages stack icon */}
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shrink-0 shadow-md">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>

          <p className="text-[12px] text-slate-300 leading-normal">
            Pages is now <strong className="text-white hover:underline cursor-pointer">Docs</strong>. Access pages, requirement specifications, and architectural documentation, all compiled directly within your Kanban workspace.
          </p>

          <div className="mt-4 pt-3 border-t border-slate-700/50 flex justify-between items-center">
            <span className="text-[10px] font-mono font-semibold text-slate-400 uppercase tracking-widest">Atlassian Confluence</span>
            <button 
              onClick={() => setShowDocsPopover(false)}
              className="text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Main Welcome Modal Dialog Container */}
      <div 
        id="kanban-welcome-onboarding-modal"
        className="w-full max-w-[960px] bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col md:flex-row animate-scale-in"
      >
        
        {/* Left Column: Configuration & Form Controls */}
        <div className="flex-1 p-8 md:p-12 flex flex-col justify-between">
          
          <div className="space-y-6">
            {/* Logo Accent header details */}
            <div className="flex items-center gap-2">
              <span className="h-6 w-6 rounded bg-[#0052cc] flex items-center justify-center text-white text-[10px] font-black tracking-wide font-mono">
                J
              </span>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#0052cc] font-mono">
                Jira Software
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Welcome!
              </h2>
              <p className="text-[13px] text-slate-500 leading-relaxed">
                Your first space is ready to kick off. It's where you'll track tasks across teams, turning big ideas into real outcomes.
              </p>
            </div>

            {/* Input - Space Name */}
            <div className="space-y-2">
              <label 
                htmlFor="wizard-kanban-space-name"
                className="block text-xs font-bold text-slate-750 tracking-wide"
              >
                Name your space <span className="text-rose-500">*</span>
              </label>
              <input
                id="wizard-kanban-space-name"
                type="text"
                value={spaceName}
                onChange={(e) => setSpaceName(e.target.value)}
                placeholder="e.g. My Kanban Space"
                className="w-full text-sm border-2 border-slate-200 rounded-md px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#0052cc]/20 focus:border-[#0052cc] transition font-medium text-slate-800"
              />
            </div>

            {/* Radio inputs - Familiarity */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-750 tracking-wide">
                How familiar are you with Jira? <span className="text-rose-500">*</span>
              </label>
              
              <div className="space-y-2">
                {/* Not familiar */}
                <label 
                  onClick={() => setFaimliaritySafe('not')}
                  className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition select-none ${
                    familiarity === 'not' 
                      ? 'border-[#0052cc] bg-blue-50/20' 
                      : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="jira-familiarity"
                    checked={familiarity === 'not'}
                    onChange={() => setFaimliaritySafe('not')}
                    className="mt-0.5 text-[#0052cc] focus:ring-[#0052cc] h-4 w-4 border-slate-300"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-800">Not familiar</span>
                    <p className="text-slate-400 mt-0.5 font-medium">I'm brand new to managing sprints, agile boards or delivery tickets.</p>
                  </div>
                </label>

                {/* Somewhat familiar */}
                <label 
                  onClick={() => setFaimliaritySafe('somewhat')}
                  className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition select-none ${
                    familiarity === 'somewhat' 
                      ? 'border-[#0052cc] bg-blue-50/20' 
                      : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="jira-familiarity"
                    checked={familiarity === 'somewhat'}
                    onChange={() => setFaimliaritySafe('somewhat')}
                    className="mt-0.5 text-[#0052cc] focus:ring-[#0052cc] h-4 w-4 border-slate-300"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-800">Somewhat familiar</span>
                    <p className="text-slate-400 mt-0.5 font-medium">I have tracked milestones on simple Trello boards or basic task lists.</p>
                  </div>
                </label>

                {/* Familiar */}
                <label 
                  onClick={() => setFaimliaritySafe('familiar')}
                  className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition select-none ${
                    familiarity === 'familiar' 
                      ? 'border-[#0052cc] bg-blue-50/20' 
                      : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="jira-familiarity"
                    checked={familiarity === 'familiar'}
                    onChange={() => setFaimliaritySafe('familiar')}
                    className="mt-0.5 text-[#0052cc] focus:ring-[#0052cc] h-4 w-4 border-slate-300"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-800">Familiar</span>
                    <p className="text-slate-400 mt-0.5 font-medium">I live and breathe backlogs, sprints planning & high velocity delivery.</p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Action Footer Button */}
          <div className="pt-8 mt-6 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-[#0052cc] animate-pulse" />
              Builds live Board
            </span>

            <button
              onClick={handleStart}
              className="px-6 py-3 bg-[#0052cc] hover:bg-[#0747a6] active:scale-98 text-white rounded-md font-bold text-sm transition shadow-md flex items-center gap-2 cursor-pointer"
            >
              <span>Get started</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Right Column: Dynamic Board Graphic Preview Matching Screenshot */}
        <div className="w-full md:w-[420px] bg-slate-100 border-l border-slate-200 p-8 flex flex-col items-center justify-center relative overflow-hidden select-none">
          
          {/* Background Graphic Accents */}
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-blue-600/10"></div>
          <div className="absolute right-0 top-0 bottom-0 w-12 bg-amber-500/10"></div>

          {/* Core dynamic preview container */}
          <div className="relative w-full max-w-[340px] bg-white rounded-xl shadow-xl border border-slate-200 p-4 z-15 overflow-hidden">
            
            {/* Header / Meta details block */}
            <div className="border-b border-slate-100 pb-2 mb-3">
              <div className="flex justify-between items-center text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono">
                <span>Kanban Preview</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              
              {/* Active title with hand-drawn curver arrow representation */}
              <div className="relative mt-2 flex items-center">
                <h3 className="text-sm font-black text-slate-800 tracking-tight py-1 truncate pr-16 bg-blue-50/50 rounded px-1.5 border border-blue-100/30">
                  {spaceName || 'My Kanban Space'}
                </h3>

                {/* Cute SVG marker hand-drawn arrow pointer */}
                <div className="absolute -right-4 -top-8 flex flex-col items-center animate-bounce-slow">
                  <span className="text-[8px] font-mono text-indigo-650 bg-indigo-50 border border-indigo-200 px-1 py-0.2 rounded font-bold shadow-3xs block transform rotate-6">
                    Live Name
                  </span>
                  <svg className="w-6 h-6 text-indigo-500 transform -scale-x-100 rotate-45 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                </div>
              </div>

              {/* Fake Sub-tabs list */}
              <div className="flex gap-2.5 text-[9px] font-bold text-slate-400 mt-2.5">
                <span className="text-[#0052cc] border-b-2 border-[#0052cc] pb-0.5">Board</span>
                <span>List</span>
                <span>Timeline</span>
                <span>Backlog</span>
              </div>
            </div>

            {/* Simulated board view lanes */}
            <div className="grid grid-cols-3 gap-2 py-1 items-start">
              
              {/* TO DO LANE */}
              <div className="space-y-1.5 bg-slate-50/80 p-1.5 rounded-lg border border-slate-100">
                <span className="text-[8px] font-extrabold text-slate-400 block uppercase px-0.5 tracking-wider">
                  To Do
                </span>
                
                {/* Simulated task card 1 */}
                <div className="bg-white p-2 rounded shadow-3xs border border-slate-100 hover:border-indigo-400 transition">
                  <div className="h-1.5 w-8 bg-blue-600/30 rounded-sm mb-1.5"></div>
                  <div className="space-y-1">
                    <div className="h-1 w-full bg-slate-300/40 rounded"></div>
                    <div className="h-1 w-2/3 bg-slate-300/40 rounded"></div>
                  </div>
                  <div className="mt-2.5 flex justify-between items-center">
                    <span className="w-2.5 h-2.5 rounded bg-blue-500"></span>
                    <span className="text-[7.5px] text-slate-400 font-mono">KAN-101</span>
                  </div>
                </div>

                {/* Simulated task card 2 */}
                <div className="bg-white p-2 rounded shadow-3xs border border-slate-100">
                  <div className="h-1.5 w-6 bg-amber-500/30 rounded-sm mb-1.5"></div>
                  <div className="h-1 w-3/4 bg-slate-300/40 rounded"></div>
                  <div className="mt-2.5 flex justify-between items-center">
                    <span className="w-2.5 h-2.5 rounded bg-amber-405"></span>
                    <span className="text-[7.5px] text-slate-400 font-mono">KAN-102</span>
                  </div>
                </div>
              </div>

              {/* IN PROGRESS LANE */}
              <div className="space-y-1.5 bg-slate-50/80 p-1.5 rounded-lg border border-slate-100">
                <span className="text-[8px] font-extrabold text-slate-400 block uppercase px-0.5 tracking-wider">
                  In Progress
                </span>

                {/* Simulated task card 3 */}
                <div className="bg-white p-2 rounded shadow-3xs border border-slate-100 hover:border-indigo-400 transition">
                  <div className="h-1.5 w-10 bg-indigo-650/20 rounded-sm mb-1.5"></div>
                  <div className="h-1 w-5/6 bg-slate-300/40 rounded mb-1"></div>
                  <div className="h-1 w-1/2 bg-slate-300/40 rounded"></div>
                  <div className="mt-2 flex justify-between items-center">
                    <span className="w-2.5 h-2.5 rounded bg-green-500 animate-pulse"></span>
                    <span className="text-[7.5px] text-slate-400 font-mono font-bold text-indigo-650">KAN-98</span>
                  </div>
                </div>
              </div>

              {/* DONE LANE */}
              <div className="space-y-1.5 bg-slate-50/80 p-1.5 rounded-lg border border-slate-100">
                <span className="text-[8px] font-extrabold text-slate-400 block uppercase px-0.5 tracking-wider">
                  Done
                </span>

                {/* Simulated completed card */}
                <div className="bg-white p-2 rounded shadow-3xs border border-emerald-100 opacity-80">
                  <div className="h-1.5 w-8 bg-emerald-500/20 rounded-sm mb-1.5"></div>
                  <div className="h-1 w-4/5 bg-slate-300/40 rounded mb-1"></div>
                  <div className="mt-2 flex justify-between items-center">
                    <div className="flex items-center gap-0.5 text-emerald-600">
                      <CheckCircle className="w-2 h-2" />
                    </div>
                    <span className="text-[7.5px] text-slate-300 font-mono line-through">KAN-82</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* Explanatory bubble bottom */}
          <div className="mt-6 text-center max-w-[280px] bg-white/65 backdrop-blur-3xs rounded-lg p-2.5 border border-slate-200/50">
            <p className="text-[10px] text-slate-500 leading-normal">
              Clicking <strong>Get Started</strong> re-aligns your active workspace cards, keys and sprint backlogs instantly based on this config template.
            </p>
          </div>

        </div>

      </div>

    </div>
  );

  // Small helper setter to bypass potential linter / standard handlers
  function setFaimliaritySafe(val: 'not' | 'somewhat' | 'familiar') {
    setFamiliarity(val);
  }
};
