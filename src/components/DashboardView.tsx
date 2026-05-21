import React, { useState } from 'react';
import { Project, Issue, Sprint, WikiPage, TrelloCard } from '../types';
import { 
  Search, 
  Plus, 
  Bell, 
  HelpCircle, 
  Settings, 
  ChevronDown, 
  ChevronRight,
  Star, 
  Compass, 
  ExternalLink, 
  User, 
  Lock,
  Sparkles,
  Info,
  X,
  FileText,
  Briefcase,
  Check,
  Zap,
  CheckCircle,
  Calendar,
  AlertCircle,
  History,
  SlidersHorizontal
} from 'lucide-react';

interface DashboardViewProps {
  currentProject: Project;
  issues: Issue[];
  sprints: Sprint[];
  pages: WikiPage[];
  cards: TrelloCard[];
  onNavigate: (view: 'dashboard' | 'jira' | 'confluence' | 'trello', tab?: string) => void;
  onQuickAction: (actionType: 'create-issue' | 'create-wiki' | 'create-card') => void;
  onUpdateIssues: (newIssues: Issue[]) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentProject,
  issues,
  sprints,
  pages,
  cards,
  onNavigate,
  onQuickAction,
  onUpdateIssues,
}) => {
  // Tab control states: Worked on, Viewed, Assigned to me, Starred, Boards
  const [activeTab, setActiveTab] = useState<'workedon' | 'viewed' | 'assigned' | 'starred' | 'boards'>('workedon');
  
  // Custom Issue Creation Modal visibility
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'story' | 'bug' | 'task'>('story');
  const [newPriority, setNewPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [newPoints, setNewPoints] = useState<number>(3);
  const [newAssignee, setNewAssignee] = useState('Emma Denyire');
  const [newDesc, setNewDesc] = useState('');

  // Floating Recent Side Overlay Menu (screenshot 4 support)
  const [isRecentOpen, setIsRecentOpen] = useState<boolean>(false);
  const [recentSearchQuery, setRecentSearchQuery] = useState('');

  // Premium Trial Popup Visibility
  const [isPremiumOpen, setIsPremiumOpen] = useState<boolean>(false);

  // Global Search bar state
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Collapsible recent space details
  const [isSpaceBoardCollapsed, setIsSpaceBoardCollapsed] = useState(false);
  const [isSpacesExpanded, setIsSpacesExpanded] = useState<boolean>(true);
  const [isFiltersExpanded, setIsFiltersExpanded] = useState<boolean>(false);
  const [isDashboardsExpanded, setIsDashboardsExpanded] = useState<boolean>(true);

  // Computed values
  const myOpenIssues = issues.filter(i => i.status !== 'done' && (i.assignedTo === 'Emma Denyire' || i.assignedTo === 'Emma'));
  const myDoneIssues = issues.filter(i => i.status === 'done' && (i.assignedTo === 'Emma Denyire' || i.assignedTo === 'Emma'));
  
  // Global space search filter
  const filteredIssues = searchQuery.trim() === '' ? [] : issues.filter(i => 
    i.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (i.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPages = searchQuery.trim() === '' ? [] : pages.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Floating recent items matching Screenshot 2 and 4
  const recentItems = [
    {
      id: 'board',
      name: 'KAN board',
      subtext: '9 minutes ago',
      type: 'board',
      onClick: () => {
        onNavigate('jira', 'board');
        setIsRecentOpen(false);
      }
    },
    {
      id: 'project',
      name: currentProject.name,
      subtext: '9 minutes ago',
      type: 'project',
      onClick: () => {
        onNavigate('jira', 'summary');
        setIsRecentOpen(false);
      }
    }
  ];

  const filteredRecentItems = recentItems.filter(item =>
    item.name.toLowerCase().includes(recentSearchQuery.toLowerCase())
  );

  // Handle addition of issues
  const handleAddNewIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const keyNumber = 101 + issues.length;
    const key = `${currentProject.key}-${keyNumber}`;

    const newIssue: Issue = {
      id: `issue-${Date.now()}`,
      key,
      title: newTitle,
      description: newDesc,
      status: 'todo',
      type: newType,
      priority: newPriority,
      epicId: null,
      sprintId: sprints.length > 0 ? sprints[0].id : null,
      storyPoints: newPoints,
      assignedTo: newAssignee,
      createdAt: new Date().toISOString(),
      comments: []
    };

    onUpdateIssues([newIssue, ...issues]);
    
    // Reset and close
    setNewTitle('');
    setNewDesc('');
    setNewType('story');
    setNewPriority('medium');
    setNewPoints(3);
    setNewAssignee('Emma Denyire');
    setIsCreateModalOpen(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f4f5f7] text-slate-930 overflow-hidden relative select-none">
      
      {/* ===================== GLOBAL TOP NAVIGATION BAR ===================== */}
      <header className="h-14 bg-white border-b border-[#dfe1e6] flex items-center justify-between px-4 shrink-0 z-30 shadow-none">
        
        {/* Left indicators: App Switcher, Branding, Search space */}
        <div className="flex items-center gap-3.5 flex-grow max-w-2xl">
          
          {/* App Switcher (3x3 Dots Grid) from screenshot */}
          <div className="p-1.5 hover:bg-slate-100 rounded cursor-pointer text-slate-500 shrink-0 transition" title="App switcher">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
              <rect x="1.5" y="1.5" width="3" height="3" rx="0.5" />
              <rect x="6.5" y="1.5" width="3" height="3" rx="0.5" />
              <rect x="11.5" y="1.5" width="3" height="3" rx="0.5" />
              <rect x="1.5" y="6.5" width="3" height="3" rx="0.5" />
              <rect x="6.5" y="6.5" width="3" height="3" rx="0.5" />
              <rect x="11.5" y="6.5" width="3" height="3" rx="0.5" />
              <rect x="1.5" y="11.5" width="3" height="3" rx="0.5" />
              <rect x="6.5" y="11.5" width="3" height="3" rx="0.5" />
              <rect x="11.5" y="11.5" width="3" height="3" rx="0.5" />
            </svg>
          </div>

          {/* Atlassian Jira Logo and Title from screenshot */}
          <div 
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 cursor-pointer select-none shrink-0"
            title="Go to For You Dashboard"
          >
            {/* Blue Waves / Sails Jira Logo */}
            <div className="text-[#0052cc] flex items-center shrink-0">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="transform -rotate-12 animate-fade-in">
                <path d="M12 2C12 2 5.5 7 5.5 12C5.5 17 12 22 12 22" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M18.5 5.5C18.5 5.5 13.5 9.5 13.5 13.5C13.5 17.5 18.5 21.5 18.5 21.5" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" opacity="0.85" />
              </svg>
            </div>
            <span className="text-[17px] font-black text-[#172b4d] tracking-tight font-sans">Jira</span>
          </div>

          {/* Connected Global Search Input */}
          <div className="flex-1 max-w-md relative">
            <div className="relative w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder={`Search: issues, wiki keys... (e.g., "${currentProject.key}")`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 hover:bg-white focus:bg-white focus:ring-1 focus:ring-blue-500/30 focus:border-[#4c9aff] rounded-md text-xs transition placeholder:text-slate-405 font-sans"
              />

              {/* LIVE SEARCH DRAWER DROPDOWN */}
            {isSearchFocused && searchQuery.trim() !== '' && (
              <div className="absolute left-0 right-0 mt-1 bg-white border border-[#dfe1e6] rounded-lg shadow-xl max-h-96 overflow-y-auto z-50 p-2 text-left">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase font-mono px-2 block tracking-wider mb-1.5">
                  Search results for "{searchQuery}"
                </span>
                
                {filteredIssues.length === 0 && filteredPages.length === 0 ? (
                  <p className="p-3 text-xs text-slate-500 text-center">No matching tasks or wiki articles found.</p>
                ) : (
                  <div className="space-y-2">
                    {/* Issues results */}
                    {filteredIssues.length > 0 && (
                      <div>
                        <div className="text-[10px] text-blue-600 font-mono font-bold px-2 py-0.5 bg-blue-50 rounded select-none mb-1">
                          Issues / Backlog
                        </div>
                        {filteredIssues.map(iss => (
                          <div
                            key={iss.id}
                            onClick={() => onNavigate('jira', 'board')}
                            className="p-1 px-2 hover:bg-slate-50 rounded cursor-pointer transition text-xs flex justify-between items-center"
                          >
                            <div className="min-w-0 flex-1 pr-3">
                              <span className="font-mono text-[10.5px] text-[#0052cc] font-semibold mr-1.5">{iss.key}</span>
                              <span className="text-slate-700 font-medium truncate">{iss.title}</span>
                            </div>
                            <span className="text-[9.5px] uppercase font-bold text-slate-400 bg-slate-100 px-1 py-0.2 rounded shrink-0">{iss.status}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Confluence articles results */}
                    {filteredPages.length > 0 && (
                      <div className="pt-1 border-t border-slate-100">
                        <div className="text-[10px] text-emerald-600 font-mono font-bold px-2 py-0.5 bg-emerald-50 rounded select-none mb-1">
                          Confluence Pages
                        </div>
                        {filteredPages.map(p => (
                          <div
                            key={p.id}
                            onClick={() => onNavigate('confluence')}
                            className="p-1 px-2 hover:bg-slate-50 rounded cursor-pointer transition text-xs flex items-center justify-between"
                          >
                            <span className="text-slate-700 font-semibold truncate flex items-center gap-1">
                              <FileText className="w-3.5 h-3.5 text-emerald-600 inline shrink-0" />
                              {p.title}
                            </span>
                            <span className="text-[9px] text-slate-400">by {p.author}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

        {/* Action Widgets right-side */}
        <div className="flex items-center gap-3">
          
          {/* Create Button (from screenshot) */}
          <button 
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="px-3 py-1.5 bg-[#0052cc] hover:bg-[#0747a6] text-white rounded-md text-xs font-semibold cursor-pointer select-none flex items-center gap-1 shadow-2xs active:scale-98 transition duration-150"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create</span>
          </button>

          {/* Premium Agile Trial Crown Indicator */}
          <button 
            type="button"
            onClick={() => setIsPremiumOpen(true)}
            className="hidden sm:flex items-center bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-md py-1 px-2.5 text-xs text-purple-700 font-bold tracking-tight gap-1 cursor-pointer transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-500 animate-pulse" />
            <span>Premium trial</span>
          </button>

          <span className="h-5 w-px bg-slate-200"></span>

          {/* Bell Notifications */}
          <button className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer transition relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 inline-block border border-white"></span>
          </button>

          {/* Help Info */}
          <button 
            onClick={() => alert(`Active Team-managed Agile workspace Sandbox.\nWorkspace Name: ${currentProject.name}\nActive Code: ${currentProject.key}`)}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer transition"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Settings */}
          <button className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer transition">
            <Settings className="w-4 h-4" />
          </button>

          {/* User Profile avatar "ED" */}
          <div className="w-7 h-7 rounded-full bg-indigo-650 hover:opacity-90 transition border border-indigo-700 select-none text-white text-[11.5px] font-black flex items-center justify-center cursor-pointer font-mono shadow-3xs" title="Logged in as Emma Denyire">
            ED
          </div>

        </div>

      </header>

      {/* ===================== LANDING PAGE CONTENT BODY ===================== */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* ===================== LEFT SIDEBAR INTERNAL COPY ===================== */}
        <aside className="hidden md:flex w-60 border-r border-[#dfe1e6] bg-[#fafbfc] flex-col shrink-0 select-none">
          
          <div className="p-4 py-3 border-b border-blank-none flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-5.5 h-5.5 rounded bg-blue-100 text-[#0052cc] flex items-center justify-center font-bold text-xs select-none">
                J
              </div>
              <span className="text-[13px] font-extrabold text-slate-800 tracking-tight">Jira Software</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 px-2.5 py-3 space-y-1">
            {/* 1. For you (Active / Selected item in screenshot) */}
            <button 
              type="button" 
              onClick={() => onNavigate('dashboard')}
              className="w-full flex items-center gap-3.5 px-3 py-1.5 rounded-md text-[#0052cc] bg-[#deebff] font-bold text-xs text-left transition duration-75 relative"
            >
              <Compass className="w-4 h-4 shrink-0 text-[#0052cc]" />
              <span className="font-semibold text-[#0052cc]">For you</span>
            </button>

            {/* Menu Items with Collapsible indicator arrowheads matched to screenshot */}
            <div className="space-y-0.5">
              <button 
                onClick={() => setIsRecentOpen(!isRecentOpen)}
                className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md text-xs text-left font-sans transition duration-75 ${isRecentOpen ? 'bg-[#deebff]/80 font-bold text-[#0052cc]' : 'hover:bg-[#ebecf0] text-slate-700 font-medium'}`}
              >
                <span className="flex items-center gap-3.5">
                  <History className={`w-4 h-4 shrink-0 transition-colors ${isRecentOpen ? 'text-[#0052cc]' : 'text-slate-450'}`} />
                  <span>Recent</span>
                </span>
                <ChevronRight className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isRecentOpen ? 'rotate-90 text-[#0052cc]' : ''}`} />
              </button>

              <button className="w-full flex items-center justify-between px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-slate-700 text-xs text-left font-sans transition duration-75">
                <span className="flex items-center gap-3.5">
                  <Star className="w-4 h-4 text-slate-450 shrink-0" />
                  <span className="font-medium text-slate-700">Starred</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button className="w-full flex items-center gap-3.5 px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-slate-700 text-xs text-left font-medium font-sans transition duration-75">
                <SlidersHorizontal className="w-4 h-4 text-slate-450 shrink-0" />
                <span className="font-medium text-slate-700">Apps</span>
              </button>

              <button className="w-full flex items-center gap-3.5 px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-slate-700 text-xs text-left font-medium font-sans transition duration-75">
                <Calendar className="w-4 h-4 text-slate-450 shrink-0" />
                <span className="font-medium text-slate-700">Plans</span>
              </button>
            </div>

            <span className="block border-t border-[#dfe1e6]/60 my-2"></span>

            {/* Spaces Header & Action Widget (matching screenshot + / - control structure) */}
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
                <div className="flex items-center gap-1.5 opacity-80 hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                  <Plus className="w-3.5 h-3.5 text-slate-500 hover:text-slate-800 cursor-pointer" onClick={() => setIsCreateModalOpen(true)} title="Create project space" />
                  <span className="text-slate-400 font-extrabold text-xs tracking-tighter cursor-pointer px-1 hover:bg-slate-200/50 rounded" title="More space controls" onClick={() => alert('Jira Spaces Action Menu')}>...</span>
                </div>
              </div>

              {/* Sub list matching Spaces structure in Screenshot 4 */}
              {isSpacesExpanded && (
                <div className="mt-1 pl-1.5 space-y-0.5 animate-fade-in">
                  {/* Labeled space header */}
                  <span className="block text-[9.5px] font-extrabold text-slate-400 uppercase tracking-wider px-3 py-0.5 select-none text-left">
                    Recent
                  </span>

                  {/* Active Workspace mapping - e.g., Wekeza Bank */}
                  <button 
                    type="button"
                    onClick={() => onNavigate('jira', 'summary')}
                    className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-[#0052cc] text-left font-sans transition"
                  >
                    {/* Blue wave visual mimicking professional space logo avatar */}
                    <div className="w-5 h-5 rounded overflow-hidden bg-[#0052cc] text-white flex items-center justify-center font-bold text-[9px] shrink-0 relative shadow-3xs">
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#0052cc] to-[#2684ff] opacity-90"></div>
                      <span className="relative z-10 font-mono font-black text-white px-0.5 tracking-tighter font-bold">
                        {currentProject.key.substring(0, 2)}
                      </span>
                    </div>
                    <span className="truncate text-xs font-semibold text-slate-850 hover:text-[#0052cc]">{currentProject.name}</span>
                  </button>

                  {/* More Spaces option with right arrowhead */}
                  <button 
                    type="button"
                    onClick={() => alert('Launching Jira Active Spaces Directory.')}
                    className="w-full flex items-center justify-between px-3 py-1 rounded hover:bg-[#ebecf0] text-slate-600 text-xs text-left font-sans transition"
                  >
                    <span className="flex items-center gap-2 text-slate-500 text-[11px] font-medium pl-1">
                      More spaces
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-405 shrink-0" />
                  </button>
                </div>
              )}
            </div>

            <span className="block border-t border-[#dfe1e6]/60 my-2"></span>

            {/* Bottom tools selection: Filters, Dashboards */}
            <div className="space-y-0.5">
              <button 
                onClick={() => alert('Jira Filters Directory.')}
                className="w-full flex items-center gap-3.5 px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-slate-700 text-xs text-left cursor-pointer transition font-sans select-none"
              >
                <span className="flex items-center gap-3.5">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="text-slate-500 shrink-0">
                    <path d="M1 3h14v1.5H1V3zm0 4h10v1.5H1V7zm0 4h6v1.5H1V11z" />
                  </svg>
                  <span className="font-semibold text-slate-700">Filters</span>
                </span>
              </button>
              
              {/* Dashboards Collapsible Section matching the high fidelity screenshot */}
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
                  <div className="flex items-center gap-1.5 opacity-80 hover:opacity-100" onClick={(e) => { e.stopPropagation(); alert('Create New Custom Performance Dashboard'); }}>
                    <Plus className="w-3.5 h-3.5 text-slate-500 hover:text-slate-800 cursor-pointer" title="Create dashboard" />
                  </div>
                </div>

                {isDashboardsExpanded && (
                  <div className="mt-1 pl-1.5 space-y-1.5 animate-fade-in text-left">
                    <p className="text-[11px] leading-relaxed text-[#5e6c84]/90 px-4 py-0.5 max-w-[210px] select-none font-sans font-medium text-slate-500">
                      Once you visit or create dashboards, they'll show up here.
                    </p>
                    
                    <button
                      type="button"
                      onClick={() => onNavigate('dashboard')}
                      className="w-full flex items-center gap-2.5 px-4 py-1 rounded hover:bg-[#ebecf0] text-[#0052cc] text-xs text-left font-sans transition select-none group"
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

            {/* External App integrations (Confluence + Trello Teams) */}
            <div className="space-y-0.5">
              <button 
                type="button" 
                onClick={() => onNavigate('confluence')}
                className="w-full flex justify-between items-center px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-slate-600 text-xs text-left font-sans"
              >
                <span className="flex items-center gap-3.5">
                  <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-semibold text-slate-700">Confluence</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 inline shrink-0" />
              </button>
              
              <button 
                type="button" 
                onClick={() => onNavigate('trello')}
                className="w-full flex justify-between items-center px-3 py-1.5 rounded-md hover:bg-[#ebecf0] text-slate-600 text-xs text-left font-sans"
              >
                <span className="flex items-center gap-3.5">
                  <Briefcase className="w-4 h-4 text-rose-500 shrink-0" />
                  <span className="font-semibold text-slate-700">Teams</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 inline shrink-0" />
              </button>
            </div>

          </div>

          {/* Customize option matching layout */}
          <div className="p-3 border-t border-[#dfe1e6]">
            <button 
              onClick={() => alert(`Active Team-managed Agile workspace Sandbox.\nWorkspace Name: ${currentProject.name}\nActive Code: ${currentProject.key}`)}
              className="text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer flex items-center gap-2.5 w-full text-left px-2"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Customize sidebar</span>
            </button>
          </div>

        </aside>

        {/* ===================== CENTRAL SCROLLABLE PANEL ===================== */}
        <div className="flex-1 flex overflow-hidden min-h-0 relative bg-white">
          
          <div className="flex-1 overflow-y-auto p-6 lg:p-8 min-h-0">
            <div className="max-w-4xl mx-auto space-y-6">
              
              {/* PAGE MAIN HEADING */}
              <div className="pb-1">
                <h1 className="text-[22px] font-bold text-[#172b4d] tracking-tight font-sans">
                  For you
                </h1>
              </div>

              {/* ===================== ROW 1: RECENT SPACES SECTION ===================== */}
              <div>
                <div className="flex justify-between items-center pb-2">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider select-none font-mono">
                    Recent spaces
                  </h3>
                  <button 
                    onClick={() => {
                      alert('Displaying and managing active Workspace registry.');
                      onNavigate('jira', 'board');
                    }}
                    className="text-xs font-semibold text-[#0052cc] hover:underline cursor-pointer"
                  >
                    View all spaces
                  </button>
                </div>

                {/* SINGLE INTERACTIVE SPACE CARD MAPPED TO CURRENT_PROJECT */}
                <div className="bg-white border border-[#dfe1e6] rounded-lg p-4 max-w-md shadow-3xs relative overflow-hidden flex flex-col justify-between">
                  <div>
                    {/* Header Space title */}
                    <div className="flex items-center gap-3">
                      {/* Space Avatar visual with folder/key identity */}
                      <div className="w-9 h-9 rounded bg-blue-100 flex items-center justify-center font-extrabold text-[#0052cc] border border-blue-200/50">
                        {currentProject.key.substring(0, 1)}
                      </div>
                      <div className="min-w-0">
                        <h4 
                          onClick={() => onNavigate('jira', 'summary')}
                          className="text-[13px] font-bold text-[#172b4d] hover:text-[#0052cc] transition cursor-pointer truncate leading-tight"
                        >
                          {currentProject.name}
                        </h4>
                        <span className="text-[10.5px] text-slate-500 font-medium block mt-0.5">
                          Team-managed software  •  Key: {currentProject.key}
                        </span>
                      </div>
                    </div>

                    {/* Quick links inside space */}
                    <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2 text-xs font-sans text-slate-705">
                      <div className="text-[10px] font-extrabold uppercase tracking-tight text-slate-400 select-none pb-0.5">
                        Quick links
                      </div>
                      
                      {/* Open work items with calculated numbers */}
                      <div 
                        onClick={() => onNavigate('jira', 'board')}
                        className="flex items-center justify-between py-1 px-1.5 hover:bg-slate-50 rounded cursor-pointer transition select-none"
                      >
                        <span className="text-[#0052cc] font-medium hover:underline">My open work items</span>
                        <span className="h-5 min-w-5 px-1 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center font-semibold text-[10px] font-mono border border-slate-200">
                          {myOpenIssues.length}
                        </span>
                      </div>

                      {/* Done work items with link */}
                      <div 
                        onClick={() => {
                          onNavigate('jira', 'board');
                        }}
                        className="flex items-center justify-between py-1 px-1.5 hover:bg-slate-50 rounded cursor-pointer transition select-none"
                      >
                        <span className="text-[#0052cc] font-medium hover:underline">Done work items</span>
                        <span className="h-5 min-w-5 px-1 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center font-semibold text-[10px] font-mono border border-emerald-100">
                          {myDoneIssues.length}
                        </span>
                      </div>

                      {/* 1 Board toggle */}
                      <div>
                        <div 
                          onClick={() => setIsSpaceBoardCollapsed(!isSpaceBoardCollapsed)}
                          className="flex items-center justify-between py-1 px-1.5 hover:bg-slate-50 rounded cursor-pointer transition select-none"
                        >
                          <span className="text-slate-700 font-medium flex items-center gap-1">
                            <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${isSpaceBoardCollapsed ? '-rotate-90' : ''}`} />
                            <span>1 board</span>
                          </span>
                        </div>
                        
                        {!isSpaceBoardCollapsed && (
                          <div className="pl-6 pt-1">
                            <button 
                              type="button"
                              onClick={() => onNavigate('jira', 'board')}
                              className="text-xs text-[#0052cc] hover:underline font-semibold block text-left"
                            >
                              🚀 {currentProject.name} Board
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  </div>
                </div>

              </div>

              {/* ===================== TAB-STRIP SELECTION ===================== */}
              <div className="pt-2">
                
                {/* Visual tabs from screenshot: Worked on, Viewed, Assigned to me, Starred, Boards */}
                <div className="flex items-center gap-6 border-b border-slate-250 select-none overflow-x-auto whitespace-nowrap scrollbar-none">
                  <button 
                    type="button"
                    onClick={() => setActiveTab('workedon')}
                    className={`pb-2.5 font-bold text-xs relative cursor-pointer font-sans transition-colors ${
                      activeTab === 'workedon' ? 'text-[#0052cc]' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Worked on
                    {activeTab === 'workedon' && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052cc] rounded-full"></span>
                    )}
                  </button>

                  <button 
                    type="button"
                    onClick={() => setActiveTab('viewed')}
                    className={`pb-2.5 font-bold text-xs relative cursor-pointer font-sans transition-colors ${
                      activeTab === 'viewed' ? 'text-[#0052cc]' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Viewed
                    {activeTab === 'viewed' && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052cc] rounded-full"></span>
                    )}
                  </button>

                  <button 
                    type="button"
                    onClick={() => setActiveTab('assigned')}
                    className={`pb-2.5 font-bold text-xs relative cursor-pointer font-sans transition-colors flex items-center gap-1 ${
                      activeTab === 'assigned' ? 'text-[#0052cc]' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <span>Assigned to me</span>
                    <span className="bg-slate-100 text-slate-550 border border-slate-200 rounded-full px-1 py-0.2 text-[9.5px] font-extrabold font-mono">
                      {myOpenIssues.length}
                    </span>
                    {activeTab === 'assigned' && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052cc] rounded-full"></span>
                    )}
                  </button>

                  <button 
                    type="button"
                    onClick={() => setActiveTab('starred')}
                    className={`pb-2.5 font-bold text-xs relative cursor-pointer font-sans transition-colors ${
                      activeTab === 'starred' ? 'text-[#0052cc]' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Starred
                    {activeTab === 'starred' && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052cc] rounded-full"></span>
                    )}
                  </button>

                  <button 
                    type="button"
                    onClick={() => setActiveTab('boards')}
                    className={`pb-2.5 font-bold text-xs relative cursor-pointer font-sans transition-colors ${
                      activeTab === 'boards' ? 'text-[#0052cc]' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Boards
                    {activeTab === 'boards' && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0052cc] rounded-full"></span>
                    )}
                  </button>
                </div>

                {/* ===================== TAB-STRIP CONTENTS AREA ===================== */}
                <div className="py-6 min-h-[320px]">
                  
                  {/* WORKED ON & VIEWED & STARRED DEFAULT: HAPPY UNBOXING EMPTY STATE */}
                  {(activeTab === 'workedon' || activeTab === 'viewed' || activeTab === 'starred') && (
                    <div className="flex flex-col items-center text-center justify-center py-4 select-none">
                      
                      {/* Premium SVG Unboxing motif from screenshot */}
                      <svg viewBox="0 0 450 320" fill="none" className="w-[320px] h-[230px] select-none mx-auto">
                        {/* Ambient Glow */}
                        <circle cx="225" cy="180" r="100" fill="#e9efff" opacity="0.5" />
                        <circle cx="210" cy="130" r="70" fill="#deebff" opacity="0.4" />
                        
                        {/* Clouds emerging from box */}
                        <g opacity="0.85">
                          <ellipse cx="225" cy="110" rx="85" ry="42" fill="white" filter="drop-shadow(0 4px 10px rgba(9, 30, 66, 0.05))" />
                          <circle cx="155" cy="125" r="35" fill="white" filter="drop-shadow(0 4px 10px rgba(9, 30, 66, 0.05))" />
                          <circle cx="295" cy="125" r="40" fill="white" filter="drop-shadow(0 4px 10px rgba(9, 30, 66, 0.05))" />
                          <circle cx="225" cy="75" r="38" fill="#deebff" opacity="0.5" />
                        </g>
                        
                        {/* Person inside cloud */}
                        <g transform="translate(195, 95)">
                          <path d="M12,20 C12,14 18,14 18,20" fill="#0052cc" />
                          <circle cx="15" cy="10" r="4.5" fill="#ffd37d" />
                          <rect x="7" y="15" width="6" height="4" rx="1" fill="#ff9d3b" />
                        </g>

                        {/* Speech bubbles & balloons */}
                        <g>
                          {/* Yellow smiley balloon */}
                          <circle cx="310" cy="105" r="12" fill="#ffd37d" />
                          <circle cx="306" cy="103" r="1.2" fill="#333" />
                          <circle cx="314" cy="103" r="1.2" fill="#333" />
                          <path d="M306,108 Q310,111 314,108" stroke="#333" strokeWidth="1.2" fill="none" />
                          <path d="M310,117 Q305,130 312,142" stroke="#abb4c4" strokeWidth="1" fill="none" />

                          {/* Blue chat indicator */}
                          <rect x="110" y="80" width="30" height="16" rx="5" fill="#0747a6" />
                          <line x1="116" y1="85" x2="132" y2="85" stroke="white" strokeWidth="1.8" />
                          <line x1="116" y1="91" x2="126" y2="91" stroke="white" strokeWidth="1.8" />
                          <path d="M125,96 L121,100 L121,96 Z" fill="#0747a6" />
                        </g>

                        {/* Orange Cardboard shipping parcel */}
                        <g transform="translate(165, 170)">
                          <path d="M15,25 L0,-8 L45,10 Z" fill="#ffe09e" opacity="0.9" />
                          <path d="M105,25 L120,-8 L75,10 Z" fill="#ffe09e" opacity="0.9" />
                          <path d="M15,25 L105,25 L105,80 L15,80 Z" fill="#ff9d3b" />
                          <path d="M15,25 L60,35 L60,80 L15,80 Z" fill="#ff8b1f" />
                          <path d="M15,25 L-15,35 L15,80 Z" fill="#ffd37d" />
                          <path d="M105,25 L135,35 L105,80 Z" fill="#ffd37d" />
                          <path d="M15,25 L60,35 L105,25 L60,42 Z" fill="#ffd37d" opacity="0.6" />
                        </g>

                        {/* Driver wheels at the cargo bottom */}
                        <g transform="translate(295, 230)" opacity="0.8">
                          <circle cx="18" cy="18" r="10" fill="#333" />
                          <circle cx="18" cy="18" r="5" fill="#fff" />
                          <rect x="-8" y="5" width="26" height="12" rx="3" fill="#0052cc" />
                          <circle cx="18" cy="-1" r="4.5" fill="#ffd37d" />
                        </g>
                      </svg>

                      <p className="text-xs text-slate-500 max-w-sm leading-normal mt-2">
                        {activeTab === 'workedon' && "You haven't worked on any issues in this space recently. Items you create or update will appear here."}
                        {activeTab === 'viewed' && "No recently viewed issues, boards or wikis recorded in this browser session."}
                        {activeTab === 'starred' && "Starred issues, plans, or collaboration channels will highlight on this pane."}
                      </p>
                    </div>
                  )}

                  {/* ASSIGNED TO ME FILTERED LIST */}
                  {activeTab === 'assigned' && (
                    <div className="space-y-3">
                      {myOpenIssues.length > 0 ? (
                        <div className="border border-slate-200 rounded-lg overflow-hidden bg-white max-w-3xl">
                          <div className="grid grid-cols-6 text-[10px] uppercase font-mono font-extrabold text-slate-400 bg-slate-50/70 p-2.5 px-4 border-b border-slate-100">
                            <span className="col-span-1">Key</span>
                            <span className="col-span-3">Summary</span>
                            <span className="col-span-1">Priority</span>
                            <span className="col-span-1">Status</span>
                          </div>
                          
                          {myOpenIssues.map(iss => (
                            <div 
                              key={iss.id}
                              onClick={() => {
                                onNavigate('jira');
                              }}
                              className="grid grid-cols-6 text-xs p-3.5 px-4 items-center hover:bg-slate-50/50 cursor-pointer border-b border-slate-100/60 font-sans"
                            >
                              <span className="font-semibold text-[#0052cc] col-span-1 font-mono">{iss.key}</span>
                              <span className="text-slate-700 font-bold truncate col-span-3 pr-4">{iss.title}</span>
                              <span className="col-span-1">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-mono uppercase tracking-wide ${
                                  iss.priority === 'high' ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-slate-100 text-slate-550'
                                }`}>
                                  {iss.priority}
                                </span>
                              </span>
                              <span className="col-span-1">
                                <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-[9.5px] font-extrabold font-mono uppercase">
                                  {iss.status}
                                </span>
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <CheckCircle className="w-10 h-10 text-emerald-500 stroke-[1.5] mx-auto mb-2" />
                          <h4 className="text-sm font-bold text-slate-700">All caught up!</h4>
                          <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1 leading-normal">
                            No open tasks are assigned to you in the "{currentProject.name}" active agile backlog.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* BOARDS TAB PRESETS */}
                  {activeTab === 'boards' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
                      <div 
                        onClick={() => onNavigate('jira', 'board')}
                        className="p-5 bg-white border border-[#dfe1e6] rounded-xl shadow-3xs cursor-pointer hover:border-[#0052cc]/40 hover:shadow-2xs transition group"
                      >
                        <div className="flex items-center gap-2.5 mb-2.5">
                          <div className="w-8 h-8 rounded bg-blue-50 text-[#0052cc] flex items-center justify-center">
                            🚀
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-800 truncate group-hover:text-[#0052cc] transition">
                              {currentProject.name} Active Board
                            </h4>
                            <span className="text-[10.5px] text-slate-450 block font-medium">Team-managed Software Board</span>
                          </div>
                        </div>
                        <p className="text-[11.5px] text-slate-400 leading-normal mb-3">
                          Interactive backlog planning, sprint tracking, and completed ticket dashboard logs.
                        </p>
                        <span className="text-[11px] font-extrabold text-[#0052cc] tracking-tight group-hover:underline">Navigate to board →</span>
                      </div>

                      <div 
                        onClick={() => onNavigate('trello')}
                        className="p-5 bg-white border border-[#dfe1e6] rounded-xl shadow-3xs cursor-pointer hover:border-rose-500/40 hover:shadow-2xs transition group"
                      >
                        <div className="flex items-center gap-2.5 mb-2.5">
                          <div className="w-8 h-8 rounded bg-rose-50 text-rose-500 flex items-center justify-center">
                            📋
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-800 truncate group-hover:text-rose-650 transition">
                              Trello Agile Lists
                            </h4>
                            <span className="text-[10.5px] text-slate-450 block font-medium">Shared Canvas Board</span>
                          </div>
                        </div>
                        <p className="text-[11.5px] text-slate-400 leading-normal mb-3">
                          Modular checklists, tag management, and board task mapping across teams.
                        </p>
                        <span className="text-[11px] font-extrabold text-rose-600 tracking-tight group-hover:underline">Open Trello Boards →</span>
                      </div>
                    </div>
                  )}

                </div>

              </div>

            </div>
          </div>

          {/* ===================== PROMOTIONAL AD/SIDEBAR COLUMN (Right) ===================== */}
          <aside className="hidden lg:block w-72 border-l border-[#dfe1e6] bg-white p-5 select-none overflow-y-auto shrink-0 z-10">
            <div className="space-y-6">
              
              {/* Promotion module widget matches Screenshot 4 */}
              <div className="border border-slate-200 rounded-lg shadow-3xs overflow-hidden flex flex-col justify-between bg-[#fafbfc]">
                
                {/* Visual Graphic Banner (Ms Teams + Slack representation) */}
                <div className="relative h-40 bg-gradient-to-tr from-[#0052cc] via-[#0747a6] to-[#01b5f5] flex items-center justify-center p-3">
                  <div className="absolute inset-0 bg-blue-600 opacity-20"></div>
                  
                  {/* Floating Mock graphic bubbles */}
                  <div className="relative w-full h-full flex items-center justify-between select-none p-1 z-10">
                    <div className="w-9 h-9 bg-white rounded-lg shadow-sm flex items-center justify-center text-xs font-black text-rose-500 shrink-0 border border-slate-100">
                      #
                    </div>

                    <div className="bg-white/95 rounded-md p-2 shadow-md max-w-[100px] flex-1 text-[8px] border border-slate-100 animate-pulse text-left select-none">
                      <span className="font-extrabold text-blue-650 font-mono block">JSM-401</span>
                      <div className="h-1 bg-slate-250 w-full rounded mt-1"></div>
                      <div className="h-1 bg-slate-250 w-2/3 rounded mt-0.5"></div>
                    </div>

                    <div className="w-9 h-9 bg-white rounded-lg shadow-sm flex items-center justify-center text-xs font-bold text-violet-600 shrink-0 border border-slate-100">
                      T
                    </div>
                  </div>
                </div>

                {/* Promotional content copies */}
                <div className="p-4 bg-white border-t border-slate-150">
                  <div className="flex items-center gap-1.5 mb-1 text-[11px] font-extrabold uppercase tracking-widest text-[#0052cc] font-mono">
                    <Zap className="w-3.5 h-3.5 fill-[#0052cc]" />
                    <span>Jira Service Management</span>
                  </div>
                  <h4 className="text-[13px] font-bold text-slate-850 tracking-tight leading-snug">
                    Link your teams, make work visible
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-2.5 leading-normal font-medium">
                    Connect customer support feeds directly with engineering backlog systems to resolve requests faster, from receipt to final deployment.
                  </p>

                  <div className="flex items-center gap-2 mt-4 text-xs">
                    <button 
                      type="button"
                      onClick={() => alert('Launching Jira Service Management template deployment pipeline. Support queues calibrated!')}
                      className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-250 text-slate-705 font-bold rounded shadow-3xs cursor-pointer transition select-none text-[11px]"
                    >
                      Try it now
                    </button>
                    <button 
                      type="button"
                      onClick={() => alert('Agile Service Management enables rapid Incident Command, Change Management, and Ticketing alignment.')}
                      className="text-[#0052cc] hover:underline font-bold text-[11px] cursor-pointer"
                    >
                      Learn more
                    </button>
                  </div>
                </div>

              </div>

              {/* Workspace tips widget */}
              <div className="bg-blue-50/50 border border-blue-10/40 rounded-lg p-4 text-left select-none">
                <div className="flex gap-2 items-start text-xs font-sans text-slate-650">
                  <Info className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-slate-800 text-[11.5px] leading-tight mb-1">Collaborate securely</h5>
                    <p className="text-[10.5px] text-slate-550 leading-normal">
                      Share documents or sync tasks easily by pasting a Confluence URL directly inside a Jira issue description to link assets automatically.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </aside>

        </div>

      </div>

      {/* ===================== NEW ISSUE CREATOR MODAL OVERLAY ===================== */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-3xs flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-lg border border-[#dfe1e6] w-full max-w-lg shadow-2xl relative flex flex-col max-h-[90vh] overflow-hidden">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4.5 border-b border-[#dfe1e6] shrink-0 text-left select-none">
              <h3 className="text-sm font-bold text-slate-800">
                Create issue
              </h3>
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleAddNewIssueSubmit} className="flex-1 overflow-y-auto p-5 text-left text-xs space-y-4">
              
              {/* Project Locked Info */}
              <div>
                <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Project
                </label>
                <div className="p-2 bg-slate-50 border border-slate-205 rounded-md text-slate-700 font-semibold flex items-center gap-2">
                  <span className="w-4.5 h-4.5 bg-blue-105 rounded text-[10px] text-[#0052cc] font-black flex items-center justify-center">{currentProject.key.substring(0, 1)}</span>
                  <span>{currentProject.name} (locked)</span>
                </div>
              </div>

              {/* Issue Type */}
              <div>
                <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Issue Type
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full p-2 bg-white border border-slate-205 rounded-md text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-[#4c9aff]"
                >
                  <option value="story">📑 Story (Feature development)</option>
                  <option value="task">☑️ Task (Deliverable task)</option>
                  <option value="bug">🐛 Bug (Defect fixing)</option>
                </select>
              </div>

              {/* Summary / Title */}
              <div>
                <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Summary / Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="What needs to be done?"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-205 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-[#4c9aff] rounded-md text-slate-750 font-medium"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  placeholder="Provide context or testing requirements here..."
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-205 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-[#4c9aff] rounded-md text-slate-750"
                />
              </div>

              {/* Two Column details: Priority and Story Points */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Priority
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full p-2 bg-white border border-slate-205 rounded-md text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-[#4c9aff]"
                  >
                    <option value="low">Low priority</option>
                    <option value="medium">Medium priority</option>
                    <option value="high">🔥 High importance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Story Points
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={13}
                    value={newPoints}
                    onChange={(e) => setNewPoints(parseInt(e.target.value) || 1)}
                    className="w-full p-2 bg-white border border-slate-205 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-[#4c9aff] rounded-md text-slate-750"
                  />
                </div>
              </div>

              {/* Assignee Selection */}
              <div>
                <label className="block text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Assignee
                </label>
                <select
                  value={newAssignee}
                  onChange={(e) => setNewAssignee(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-205 rounded-md text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-[#4c9aff]"
                >
                  <option value="Emma Denyire">Emma Denyire (Logged-in User)</option>
                  <option value="Sarah Jenkins">Sarah Jenkins (Engineering Owner)</option>
                  <option value="Marcus Chen">Marcus Chen (Technical Lead)</option>
                  <option value="David Kim">David Kim (QA Lead)</option>
                </select>
              </div>

            </form>

            {/* Modal Footer */}
            <div className="p-3.5 bg-slate-50 border-t border-[#dfe1e6] flex justify-end gap-2.5 shrink-0 text-xs">
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="px-3.5 py-1.5 hover:bg-slate-200 text-slate-655 rounded transition font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddNewIssueSubmit}
                className="px-4 py-1.5 bg-[#0052cc] hover:bg-[#0747a6] text-white rounded transition font-bold shadow-2xs cursor-pointer"
              >
                Create
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ===================== PREMIUM ANALYTICS POPUP OVERLAY ===================== */}
      {isPremiumOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-3xs flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-lg border border-[#dfe1e6] w-full max-w-md shadow-2xl relative overflow-hidden flex flex-col p-6 text-center text-xs">
            
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3.5 text-purple-600 text-lg">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>

            <h3 className="text-md font-extrabold text-[#172b4d] tracking-tight">
              Unlock AtlaFlow Premium Agile Analytics
            </h3>
            
            <p className="text-slate-500 mt-2 hover:text-slate-650 leading-relaxed font-sans font-medium px-2">
              Transform raw backlogs into predictive, visual sprint health forecasts. Upgrade to unblock enterprise agile engines:
            </p>

            {/* Premium feature list */}
            <div className="mt-4 space-y-2 max-w-xs mx-auto text-left py-2 font-medium">
              <div className="flex items-start gap-2 text-slate-700 text-[11px] leading-relaxed">
                <Check className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                <span>**Real-time Cycle, Lead-time & Burndown Charting** with interactive timelines.</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700 text-[11px] leading-relaxed">
                <Check className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                <span>**Automatic Release Notes Generation** using native server-side Gemini AI models.</span>
              </div>
              <div className="flex items-start gap-2 text-slate-700 text-[11px] leading-relaxed">
                <Check className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                <span>**Multivariate Risk and Bottleneck Diagnosis** mapping workspace sprint dependencies.</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  alert('Thank you for choosing AtlaFlow premium templates! Calibrating AI space analyzers...');
                  setIsPremiumOpen(false);
                }}
                className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded font-bold cursor-pointer transition"
              >
                Start Free Trial
              </button>
              <button
                type="button"
                onClick={() => setIsPremiumOpen(false)}
                className="w-full py-1.5 text-slate-400 hover:text-slate-650 font-bold cursor-pointer text-[10.5px]"
              >
                Dismiss
              </button>
            </div>

          </div>
        </div>
      )}

      {/* FLOATING RECENT POPUP DROPDOWN (matching screenshot 4) */}
      {isRecentOpen && (
        <div className="absolute left-[242px] top-[140px] w-76 bg-white rounded-xl shadow-[2px_12px_32px_rgba(9,30,66,0.18),_0_0_1px_rgba(9,30,66,0.25)] border border-[#dfe1e6] z-50 p-4 text-left font-sans flex flex-col max-h-[460px] animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between mb-3 shrink-0">
            <span className="text-[14px] font-bold text-[#172b4d] font-sans">Recent</span>
            <button 
              type="button"
              onClick={() => setIsRecentOpen(false)}
              className="p-1 hover:bg-[#ebecf0] rounded-sm transition text-slate-500 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Search Box */}
          <div className="relative mb-3 shrink-0">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-450 pointer-events-none" />
            <input
              type="text"
              placeholder="Search recent items"
              value={recentSearchQuery}
              onChange={(e) => setRecentSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#dfe1e6] hover:bg-slate-50 focus:bg-white focus:ring-1 focus:ring-[#0052cc] focus:border-[#0052cc] rounded-md text-xs transition placeholder:text-slate-400 font-sans"
              autoFocus
            />
          </div>

          {/* Today subheader and items scroll */}
          <div className="flex-1 overflow-y-auto min-h-0">
            <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#5e6c84] mb-1.5 select-none text-left pl-1">
              Today
            </div>

            <div className="space-y-1">
              {filteredRecentItems.length === 0 ? (
                <div className="text-xs text-slate-500 py-3 text-center bg-slate-50 rounded">
                  No matching items
                </div>
              ) : (
                filteredRecentItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={item.onClick}
                    className="flex items-center gap-3 p-2 hover:bg-[#f4f5f7] rounded-md cursor-pointer transition select-none group"
                  >
                    {/* Icon container */}
                    <div className="shrink-0 animate-fade-in">
                      {item.type === 'board' ? (
                        <div className="w-7 h-7 rounded bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                          <svg className="w-4 h-4 text-[#42526e] group-hover:text-[#0052cc] transition" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <path d="M9 3v18" />
                            <path d="M15 3v18" />
                          </svg>
                        </div>
                      ) : (
                        <div className="w-7 h-7 rounded overflow-hidden bg-[#0052cc] text-white flex items-center justify-center font-bold text-[9px] relative shadow-3xs">
                          <div className="absolute inset-0 bg-gradient-to-tr from-[#0052cc] to-[#2684ff] opacity-90"></div>
                          <span className="relative z-10 font-mono font-black text-white px-0.5 tracking-tighter">
                            {currentProject.key.substring(0, 2)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Meta info */}
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#172b4d] group-hover:text-[#0052cc] transition truncate">
                        {item.name}
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium pb-0.5">
                        {item.subtext}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* View all recent items option */}
          <div className="mt-3 pt-2.5 border-t border-[#dfe1e6]/80 shrink-0">
            <button
              type="button"
              onClick={() => {
                alert('Launching complete workspaces with history logging.');
                setIsRecentOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-1.5 py-1 text-xs text-slate-700 hover:text-slate-900 transition font-semibold"
            >
              {/* Hamburger list icon */}
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="text-slate-500">
                <path d="M1 3h14v1.5H1V3zm0 4h14v1.5H1V7zm0 4h14v1.5H1V11z" />
              </svg>
              <span>View all recent items</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
