import React from 'react';
import { Project } from '../types';
import { 
  LayoutDashboard, 
  Kanban, 
  BookOpen, 
  Trello, 
  Settings, 
  FolderSync,
  Layers,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  currentProject: Project | null;
  activeView: 'dashboard' | 'jira' | 'confluence' | 'trello';
  onViewChange: (view: 'dashboard' | 'jira' | 'confluence' | 'trello') => void;
  onOpenWizard: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentProject,
  activeView,
  onViewChange,
  onOpenWizard,
}) => {
  if (!currentProject) return null;

  const menuItems = [
    {
      id: 'dashboard' as const,
      name: 'Unified Dashboard',
      description: 'Executive project overview',
      icon: LayoutDashboard,
      color: 'text-indigo-500 bg-indigo-500/10'
    },
    {
      id: 'jira' as const,
      name: 'Jira Software',
      description: 'Sprints, Backlog & Tracking',
      icon: Layers,
      color: 'text-blue-500 bg-blue-500/10'
    },
    {
      id: 'confluence' as const,
      name: 'Confluence Wiki',
      description: 'Folders, Pages & Specs',
      icon: BookOpen,
      color: 'text-emerald-500 bg-emerald-500/10'
    },
    {
      id: 'trello' as const,
      name: 'Trello Boards',
      description: 'Visual Card Canvas',
      icon: Trello,
      color: 'text-rose-500 bg-rose-500/10'
    }
  ];

  return (
    <aside className="w-68 border-r border-slate-800 bg-slate-950 flex flex-col shrink-0 h-screen select-none animate-fade-in">
      {/* Brand & Workspace Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
            <FolderSync className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-[14px] font-bold text-white tracking-tight leading-none mb-0.5">AtlaFlow</h1>
            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest font-mono">Omni-Workspace</span>
          </div>
        </div>
        <button 
          onClick={onOpenWizard}
          className="p-1 px-2 rounded-md bg-slate-900 hover:bg-slate-800 text-[11px] font-medium text-slate-300 flex items-center gap-1 border border-slate-800 transition duration-150"
          title="Switch Project Space"
        >
          <Sparkles className="h-3 w-3 text-indigo-400" />
          <span>Switch</span>
        </button>
      </div>

      {/* Current Selection Information Panel */}
      <div className="p-4 bg-slate-900/40 border-b border-slate-800">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active Space</span>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            {currentProject.key}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="font-semibold text-slate-200 text-[13px] truncate">
            {currentProject.name}
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
          {currentProject.description}
        </p>
      </div>

      {/* Navigation Options */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full group flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition duration-150 border ${
                isActive 
                  ? 'bg-indigo-600/15 text-indigo-300 border-indigo-500/30' 
                  : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200 border-transparent'
              }`}
            >
              <div className={`p-1.5 rounded-md mt-0.5 transition ${isActive ? 'bg-indigo-550/20 text-indigo-400' : 'bg-slate-950 text-slate-400'}`}>
                <IconComponent className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold truncate group-hover:translate-x-0.5 transition-transform duration-150">
                  {item.name}
                </div>
                <div className={`text-[10.5px] mt-0.25 truncate ${isActive ? 'text-indigo-400' : 'text-slate-500'}`}>
                  {item.description}
                </div>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Team & Workspace Attributions */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/20">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-200 flex items-center justify-center font-bold text-xs uppercase shadow-sm border border-slate-700">
              ED
            </div>
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-950 rounded-full"></div>
          </div>
          <div className="truncate flex-1">
            <div className="text-[12.5px] font-medium text-slate-300 truncate leading-tight">Emma Denyire</div>
            <span className="text-[10px] text-slate-500 font-mono tracking-tight font-medium">Workspace Admin</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
