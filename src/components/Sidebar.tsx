import React, { useState } from 'react';
import { Project } from '../types';
import { 
  Compass, 
  History, 
  Star, 
  SlidersHorizontal, 
  Calendar, 
  Plus, 
  ChevronRight, 
  Settings,
  FileText,
  Briefcase,
  ExternalLink
} from 'lucide-react';

interface SidebarProps {
  currentProject: Project | null;
  activeView: 'dashboard' | 'jira' | 'confluence' | 'trello';
  onViewChange: (view: 'dashboard' | 'jira' | 'confluence' | 'trello', tab?: string) => void;
  onOpenWizard: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentProject,
  activeView,
  onViewChange,
  onOpenWizard,
}) => {
  if (!currentProject) return null;

  const [isRecentOpen, setIsRecentOpen] = useState(false);
  const [isSpacesExpanded, setIsSpacesExpanded] = useState(true);
  const [isDashboardsExpanded, setIsDashboardsExpanded] = useState(true);

  return (
    <aside className="hidden md:flex w-60 border-r border-[#dfe1e6] bg-[#fafbfc] flex-col shrink-0 select-none h-screen transition-colors duration-150 relative">
      {/* -------------------- BRANDING / LOGO HEADER -------------------- */}
      <div className="p-4 py-3 border-b border-[#dfe1e6]/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-5.5 h-5.5 rounded bg-[#0052cc] text-white flex items-center justify-center font-bold text-xs select-none">
            J
          </div>
          <span className="text-[13px] font-extrabold text-slate-800 tracking-tight">Jira Software</span>
        </div>
      </div>

      {/* -------------------- MAIN NAVIGATION LIST -------------------- */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        
        {/* 1. For you (Active / Selected item when activeView is 'dashboard') */}
        <button 
          type="button" 
          onClick={() => onViewChange('dashboard')}
          className={`w-full flex items-center gap-3.5 px-3 py-1.5 rounded-md text-xs text-left transition duration-75 relative ${
            activeView === 'dashboard'
              ? 'text-[#0052cc] bg-[#deebff] font-bold'
              : 'hover:bg-[#ebecf0] text-slate-705 font-medium'
          }`}
        >
          <Compass className={`w-4 h-4 shrink-0 ${activeView === 'dashboard' ? 'text-[#0052cc]' : 'text-slate-450'}`} />
          <span>For you</span>
        </button>

        {/* Menu Items with Collapsible indicator arrowheads */}
        <div className="space-y-0.5">
          {/* Recent Collapsible link dropdown */}
          <button 
            type="button"
            onClick={() => setIsRecentOpen(!isRecentOpen)}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md text-xs text-left font-sans transition duration-75 ${
              isRecentOpen 
                ? 'bg-[#deebff]/80 font-bold text-[#0052cc]' 
                : 'hover:bg-[#ebecf0] text-slate-705 font-medium'
            }`}
          >
            <span className="flex items-center gap-3.5">
              <History className={`w-4 h-4 shrink-0 transition-colors ${isRecentOpen ? 'text-[#0052cc]' : 'text-slate-450'}`} />
              <span>Recent</span>
            </span>
            <ChevronRight className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isRecentOpen ? 'rotate-90 text-[#0052cc]' : ''}`} />
          </button>

          {/* If Recent is open, render its children inline beautifully */}
          {isRecentOpen && (
            <div className="pl-6 pr-1 py-1 space-y-1 bg-slate-100/40 rounded-md mb-1 animate-fade-in border border-slate-205/50">
              <button 
                type="button"
                onClick={() => {
                  onViewChange('jira', 'board');
                  setIsRecentOpen(false);
                }}
                className="w-full text-[11px] text-[#0052cc] hover:underline font-semibold text-left py-0.5"
              >
                📋 {currentProject?.key || 'KAN'} Board
              </button>
              <button 
                type="button"
                onClick={() => {
                  onViewChange('jira', 'summary');
                  setIsRecentOpen(false);
                }}
                className="w-full text-[11px] text-[#0052cc] hover:underline font-semibold text-left py-0.5"
              >
                📊 {currentProject?.name || 'Wekeza Bank'} Summary
              </button>
            </div>
          )}

          <button className="w-full flex items-center justify-between px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-slate-705 text-xs text-left font-sans transition duration-75">
            <span className="flex items-center gap-3.5">
              <Star className="w-4 h-4 text-slate-450 shrink-0" />
              <span className="font-medium text-slate-705">Starred</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </button>

          <button className="w-full flex items-center gap-3.5 px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-slate-705 text-xs text-left font-medium font-sans transition duration-75">
            <SlidersHorizontal className="w-4 h-4 text-slate-450 shrink-0" />
            <span className="font-medium text-slate-705">Apps</span>
          </button>

          <button className="w-full flex items-center gap-3.5 px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-slate-705 text-xs text-left font-medium font-sans transition duration-75">
            <Calendar className="w-4 h-4 text-slate-450 shrink-0" />
            <span className="font-medium text-slate-705">Plans</span>
          </button>
        </div>

        <span className="block border-t border-[#dfe1e6]/60 my-2"></span>

        {/* -------------------- SPACES ACCORDION SUB SECTION -------------------- */}
        <div className="pt-0.5 animate-fade-in">
          <div 
            onClick={() => setIsSpacesExpanded(!isSpacesExpanded)}
            className="w-full flex items-center justify-between px-3 py-1.5 select-none hover:bg-[#ebecf0]/60 rounded-md cursor-pointer transition text-[#5e6c84] text-[11px] font-bold uppercase tracking-wider font-sans text-left"
          >
            <div className="flex items-center gap-1.5">
              <ChevronRight 
                className={`w-3.5 h-3.5 text-slate-500 transition-transform ${isSpacesExpanded ? 'rotate-90 text-slate-600' : ''}`} 
              />
              <span>Spaces</span>
            </div>
            <div className="flex items-center gap-1.5 opacity-85 hover:opacity-100" onClick={(e) => { e.stopPropagation(); onOpenWizard(); }}>
              <Plus className="w-3.5 h-3.5 text-slate-500 hover:text-slate-800 cursor-pointer" title="Switch Workspace" />
            </div>
          </div>

          {isSpacesExpanded && (
            <div className="mt-1 pl-1.5 space-y-0.5 animate-fade-in text-left">
              <span className="block text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wider px-3 py-0.5 select-none">
                Recent
              </span>

              {/* Active Workspace mapping - e.g., Wekeza Bank */}
              <button 
                type="button"
                onClick={() => onViewChange('jira', 'summary')}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-md text-left font-sans transition ${
                  activeView === 'jira'
                    ? 'bg-[#deebff] text-[#0052cc] font-bold'
                    : 'hover:bg-[#ebecf0] text-slate-705 font-semibold'
                }`}
              >
                {/* Blue wave visual mimicking professional space logo avatar */}
                <div className="w-5 h-5 rounded overflow-hidden bg-[#0052cc] text-white flex items-center justify-center font-bold text-[9px] shrink-0 relative shadow-3xs">
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#0052cc] to-[#2684ff] opacity-90"></div>
                  <span className="relative z-10 font-mono font-black text-white px-0.5 tracking-tighter">
                    {currentProject.key.substring(0, 2)}
                  </span>
                </div>
                <span className={`truncate text-xs ${activeView === 'jira' ? 'text-[#0052cc] font-bold' : 'text-slate-800 hover:text-[#0052cc]'}`}>
                  {currentProject.name}
                </span>
              </button>

              {/* More spaces options list link */}
              <button 
                type="button"
                onClick={onOpenWizard}
                className="w-full flex items-center justify-between px-3 py-1 rounded hover:bg-[#ebecf0] text-slate-600 text-xs text-left font-sans transition"
              >
                <span className="flex items-center gap-2 text-slate-500 text-[11px] font-medium pl-1">
                  More spaces
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            </div>
          )}
        </div>

        <span className="block border-t border-[#dfe1e6]/60 my-2"></span>

        {/* -------------------- TOOLS: FILTERS & DASHBOARDS -------------------- */}
        <div className="space-y-0.5">
          <button 
            type="button"
            onClick={() => onViewChange('dashboard')}
            className="w-full flex items-center gap-3 px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-slate-700 text-xs text-left cursor-pointer transition font-sans select-none"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="text-slate-500 shrink-0">
              <path d="M1 3h14v1.5H1V3zm0 4h10v1.5H1V7zm0 4h6v1.5H1V11z" />
            </svg>
            <span className="font-semibold text-slate-700">Filters</span>
          </button>

          {/* Dashboards Section */}
          <div className="pt-0.5 animate-fade-in">
            <div 
              onClick={() => setIsDashboardsExpanded(!isDashboardsExpanded)}
              className="w-full flex items-center justify-between px-3 py-1.5 select-none hover:bg-[#ebecf0]/60 rounded-md cursor-pointer transition text-[#5e6c84] text-[11px] font-bold uppercase tracking-wider font-sans text-left"
            >
              <div className="flex items-center gap-1.5">
                <ChevronRight 
                  className={`w-3.5 h-3.5 text-slate-500 transition-transform ${isDashboardsExpanded ? 'rotate-90 text-slate-600' : ''}`} 
                />
                <span>Dashboards</span>
              </div>
            </div>

            {isDashboardsExpanded && (
              <div className="mt-1 pl-1.5 space-y-1.5 animate-fade-in text-left">
                <p className="text-[11px] leading-relaxed text-[#5e6c84]/90 px-4 py-0.5 max-w-[210px] select-none font-sans font-medium text-slate-500">
                  Once you visit or create dashboards, they'll show up here.
                </p>
                <button
                  type="button"
                  onClick={() => onViewChange('dashboard')}
                  className="w-full flex items-center gap-2 px-4 py-1 rounded hover:bg-[#ebecf0] text-[#0052cc] text-xs text-left font-sans transition select-none group"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#0052cc]/80 group-hover:text-[#0052cc] transition">
                    <rect x="3" y="3" width="7" height="9" />
                    <rect x="14" y="3" width="7" height="5" />
                    <rect x="14" y="12" width="7" height="9" />
                    <rect x="3" y="16" width="7" height="5" />
                  </svg>
                  <span className="font-bold text-[11px] hover:underline">View all dashboards</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <span className="block border-t border-[#dfe1e6]/60 my-2"></span>

        {/* -------------------- EXTERNAL INTEGRATIONS SECTION -------------------- */}
        <div className="space-y-0.5">
          <button 
            type="button" 
            onClick={() => onViewChange('confluence')}
            className={`w-full flex justify-between items-center px-3 py-1.5 rounded-md text-xs text-left font-sans transition ${
              activeView === 'confluence'
                ? 'bg-[#deebff] text-[#0052cc] font-bold'
                : 'hover:bg-[#ebecf0] text-slate-600'
            }`}
          >
            <span className="flex items-center gap-3.5">
              <FileText className={`w-4 h-4 shrink-0 ${activeView === 'confluence' ? 'text-[#0052cc]' : 'text-emerald-600'}`} />
              <span className={`font-semibold ${activeView === 'confluence' ? 'text-[#0052cc]' : 'text-slate-700'}`}>Confluence</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 inline shrink-0" />
          </button>
          
          <button 
            type="button" 
            onClick={() => onViewChange('trello')}
            className={`w-full flex justify-between items-center px-3 py-1.5 rounded-md text-xs text-left font-sans transition ${
              activeView === 'trello'
                ? 'bg-[#deebff] text-[#0052cc] font-bold'
                : 'hover:bg-[#ebecf0] text-slate-605'
            }`}
          >
            <span className="flex items-center gap-3.5">
              <Briefcase className={`w-4 h-4 shrink-0 ${activeView === 'trello' ? 'text-[#0052cc]' : 'text-rose-500'}`} />
              <span className={`font-semibold ${activeView === 'trello' ? 'text-[#0052cc]' : 'text-slate-700'}`}>Teams</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 inline shrink-0" />
          </button>
        </div>
      </div>

      {/* -------------------- FOOTER ACTION -------------------- */}
      <div className="p-3 border-t border-[#dfe1e6]">
        <button 
          onClick={onOpenWizard}
          className="text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer flex items-center gap-2.5 w-full text-left px-2"
        >
          <Settings className="w-4 h-4 text-slate-400" />
          <span>Customize sidebar</span>
        </button>
      </div>
    </aside>
  );
};
