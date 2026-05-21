import React, { useState } from 'react';
import { ProjectTemplate } from '../types';
import { Kanban, Layers, Compass, HelpCircle, ArrowRight, ShieldCheck } from 'lucide-react';

interface WorkspaceWizardProps {
  onInitialize: (template: ProjectTemplate, customName: string, customKey: string) => void;
  onCancel?: () => void;
  showCancel?: boolean;
}

export const WorkspaceWizard: React.FC<WorkspaceWizardProps> = ({ 
  onInitialize, 
  onCancel,
  showCancel = false 
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<ProjectTemplate>('scrum');
  const [name, setName] = useState('');
  const [key, setKey] = useState('');

  // Auto-generate keys based on template/name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (val.length >= 3) {
      setKey(val.trim().substring(0, 3).toUpperCase());
    } else {
      setKey('');
    }
  };

  const handleSelect = (template: ProjectTemplate) => {
    setSelectedTemplate(template);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim() || getDefaultName(selectedTemplate);
    const finalKey = key.trim() || getDefaultKey(selectedTemplate);
    onInitialize(selectedTemplate, finalName, finalKey);
  };

  const getDefaultName = (tpl: ProjectTemplate) => {
    if (tpl === 'kanban') return 'Rapid Pipeline Delivery';
    if (tpl === 'scrum') return 'Velocity Engineering Space';
    return 'Strategic Launch Campaign';
  };

  const getDefaultKey = (tpl: ProjectTemplate) => {
    if (tpl === 'kanban') return 'RAP';
    if (tpl === 'scrum') return 'VEL';
    return 'LAUNCH';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl border border-slate-100 p-8 md:p-12 transition">
        
        {/* Step Header */}
        <div className="mb-8 border-b border-slate-100 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 rounded bg-indigo-50 text-[11px] font-semibold text-indigo-600 uppercase tracking-widest leading-none font-mono">Step 1 of 2</span>
            <span className="text-slate-300 text-xs">|</span>
            <span className="text-slate-400 text-xs flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-emerald-500" />
              Environment Ready
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Select a template for your first space
          </h2>
          <p className="text-slate-400 text-[13px] md:text-sm mt-1.5 leading-relaxed max-w-3xl">
            If you're not sure what to choose, don't worry. You can quickly create a new space or switch templates if this one's not right for you. Under the hood, we configure Jira board pipelines, Wiki folder spaces and collaborative Trello lists.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Templates Grid - Mimicking the attachments */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* KANBAN */}
            <div 
              onClick={() => handleSelect('kanban')}
              className={`relative cursor-pointer rounded-xl border-2 p-5 text-left transition select-none flex flex-col justify-between ${
                selectedTemplate === 'kanban' 
                  ? 'border-indigo-600 bg-indigo-50/5 ring-1 ring-indigo-600/10' 
                  : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'
              }`}
            >
              <div>
                {/* Visual Card Illustration */}
                <div className="h-32 w-full bg-slate-50 rounded-lg p-3 flex flex-col justify-between mb-4 border border-slate-100 overflow-hidden">
                  <div className="flex gap-1.5">
                    <div className="w-1/3 h-5 bg-white border border-slate-100 rounded shadow-2xs flex items-center px-1">
                      <div className="w-2 h-2 rounded bg-indigo-400 shrink-0"></div>
                    </div>
                    <div className="w-1/3 h-5 bg-white border border-slate-100 rounded shadow-2xs flex items-center px-1">
                      <div className="w-2 h-2 rounded bg-indigo-400 shrink-0"></div>
                    </div>
                    <div className="w-1/3 h-5 bg-white border border-slate-100 rounded shadow-2xs flex items-center px-1">
                      <div className="w-2 h-2 rounded bg-indigo-400 shrink-0"></div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <div className="flex-1 bg-indigo-500/10 rounded px-1.5 py-1 flex items-center justify-between">
                      <div className="h-2 w-3/4 bg-indigo-400/30 rounded"></div>
                      <div className="h-2 w-2 rounded-full bg-indigo-500"></div>
                    </div>
                    <div className="w-6 h-6 bg-slate-100 rounded-full shrink-0 flex items-center justify-center">
                      <Kanban className="h-3 w-3 text-slate-500" />
                    </div>
                  </div>
                </div>

                <div className="mb-1 flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 font-mono">Kanban</span>
                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-amber-100 text-amber-800 rounded font-mono uppercase">Popular</span>
                </div>
                <h3 className="text-[14px] font-bold text-slate-800 leading-tight">
                  A simple board to visualize your workflow
                </h3>
                <p className="text-[11.5px] text-slate-500 mt-2 leading-relaxed">
                  A flexible and efficient way to manage agile work, with a multi-lane board and continuous delivery timeline.
                </p>
              </div>
            </div>

            {/* SCRUM */}
            <div 
              onClick={() => handleSelect('scrum')}
              className={`relative cursor-pointer rounded-xl border-2 p-5 text-left transition select-none flex flex-col justify-between ${
                selectedTemplate === 'scrum' 
                  ? 'border-indigo-600 bg-indigo-50/5 ring-1 ring-indigo-600/10' 
                  : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'
              }`}
            >
              <div>
                {/* Visual Card Illustration */}
                <div className="h-32 w-full bg-slate-50 rounded-lg p-3 flex flex-col justify-between mb-4 border border-slate-100 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <div className="h-2 w-6 bg-slate-300 rounded"></div>
                      <span className="text-[9px] font-mono text-slate-400">Sprint 1</span>
                    </div>
                    <span className="px-1 text-[8px] bg-emerald-100 text-emerald-800 rounded font-bold font-mono uppercase">Active</span>
                  </div>

                  <div className="flex items-center justify-center py-2">
                    <div className="relative flex items-center justify-center">
                      {/* Loop Arrow Drawing */}
                      <div className="w-12 h-12 rounded-full border-4 border-dashed border-indigo-400/40 animate-spin-slow flex items-center justify-center"></div>
                      <Layers className="h-4 w-4 text-indigo-500 absolute" />
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[9px] font-mono text-slate-400">
                    <span>Backlog: 5</span>
                    <span>Board: 3</span>
                  </div>
                </div>

                <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 font-mono block mb-1">Scrum</span>
                <h3 className="text-[14px] font-bold text-slate-800 leading-tight">
                  Deliver work in short, repeatable blocks
                </h3>
                <p className="text-[11.5px] text-slate-500 mt-2 leading-relaxed">
                  Plan, prioritize, and schedule work using agile sprints with a dedicated backlog, story point estimatons & sprint goals.
                </p>
              </div>
            </div>

            {/* BUSINESS */}
            <div 
              onClick={() => handleSelect('business')}
              className={`relative cursor-pointer rounded-xl border-2 p-5 text-left transition select-none flex flex-col justify-between ${
                selectedTemplate === 'business' 
                  ? 'border-indigo-600 bg-indigo-50/5 ring-1 ring-indigo-600/10' 
                  : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'
              }`}
            >
              <div>
                {/* Visual Card Illustration */}
                <div className="h-32 w-full bg-slate-50 rounded-lg p-3 flex flex-col justify-between mb-4 border border-slate-100 overflow-hidden">
                  <div className="flex items-center gap-1 justify-between">
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">Business Launch</span>
                    <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2/3 bg-indigo-500/15 rounded"></div>
                      <div className="h-1.5 w-1/5 bg-slate-200 rounded"></div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-1/3 bg-indigo-500/10 rounded"></div>
                      <div className="h-1.5 w-2/3 bg-slate-200 rounded"></div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <div className="bg-emerald-500/10 rounded-full px-2 py-0.5 flex items-center gap-1">
                      <Compass className="h-2.5 w-2.5 text-emerald-600" />
                      <span className="text-[8px] text-emerald-700 font-bold font-mono">COLLABORATIVE</span>
                    </div>
                  </div>
                </div>

                <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 font-mono block mb-1">Business</span>
                <h3 className="text-[14px] font-bold text-slate-800 leading-tight">
                  Collaboration for business teams
                </h3>
                <p className="text-[11.5px] text-slate-500 mt-2 leading-relaxed">
                  Designed to help your business team collaborate, with checklists, campaigns workflows, timeline planning, and unified reports.
                </p>
              </div>
            </div>

          </div>

          {/* Form Credentials Section - Step 2 Details In same layout */}
          <div className="bg-slate-50/60 rounded-xl p-6 border border-slate-100 space-y-4">
            <h4 className="text-sm font-bold text-slate-800">Space Metadata Configuration (Optional)</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="space-name">
                  Project Space Name
                </label>
                <input
                  id="space-name"
                  type="text"
                  placeholder={`E.g. ${getDefaultName(selectedTemplate)}`}
                  value={name}
                  onChange={handleNameChange}
                  className="w-full text-sm border border-slate-200 rounded-lg px-3.5 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700" htmlFor="space-key">
                  Space Access Key
                </label>
                <input
                  id="space-key"
                  type="text"
                  placeholder={`E.g. ${getDefaultKey(selectedTemplate)}`}
                  value={key}
                  onChange={(e) => setKey(e.target.value.toUpperCase().slice(0, 6))}
                  className="w-full text-sm border border-slate-200 rounded-lg px-3.5 py-2.5 bg-white font-mono font-medium tracking-wide focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                  maxLength={6}
                />
              </div>

            </div>
            <p className="text-[11px] text-slate-400 leading-normal flex items-center gap-1.5">
              <HelpCircle className="h-3 w-3 text-slate-400 shrink-0" />
              <span>Leaving these blank will automatically load beautiful sample data customized for the **{selectedTemplate.toUpperCase()}** layout immediately.</span>
            </p>
          </div>

          {/* Core CTAs */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-6">
            <div>
              {showCancel && onCancel ? (
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
              ) : (
                <span className="text-xs text-slate-400 font-medium">Clicking Next creates a completely offline sandbox context.</span>
              )}
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-semibold text-sm flex items-center gap-2 transition shadow-sm hover:shadow active:scale-98"
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
