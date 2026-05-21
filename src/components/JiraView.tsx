import React, { useState, useMemo, useEffect } from 'react';
import { Issue, Sprint, IssueStatus, IssueType, IssuePriority, Epic, WikiPage, Comment, Project } from '../types';
import { EPICS, AUTHORS } from '../utils/sampleData';
import { 
  Plus, 
  Search, 
  MessageSquare, 
  Layers, 
  Trash, 
  Check, 
  ExternalLink,
  ChevronDown,
  Calendar,
  Sparkles,
  Zap,
  CheckCircle,
  AlertCircle,
  Info,
  X,
  BookOpen,
  Users,
  Code,
  BarChart2,
  LayoutGrid,
  FileText,
  Terminal,
  ArrowRight,
  Lock
} from 'lucide-react';

interface JiraViewProps {
  currentProject: Project | null;
  issues: Issue[];
  sprints: Sprint[];
  pages: WikiPage[];
  onUpdateIssues: (newIssues: Issue[]) => void;
  onUpdateSprints: (newSprints: Sprint[]) => void;
  onNavigateToWiki: () => void;
  initialTab?: string;
  onTabChange?: (tab: string) => void;
}

export const JiraView: React.FC<JiraViewProps> = ({
  currentProject,
  issues,
  sprints,
  onUpdateIssues,
  onUpdateSprints,
  onNavigateToWiki,
  initialTab,
  onTabChange,
}) => {
  const isKanban = currentProject?.template === 'kanban';

  // Support Kanban views: summary, timeline, board, calendar, list, forms, development
  const [activeTab, setActiveTab] = useState<string>(initialTab || 'summary');
  
  // Quickstart right-sidebar persistent panel state
  const [isQuickstartDismissed, setIsQuickstartDismissed] = useState<boolean>(false);
  const [expandedQuickstartStep, setExpandedQuickstartStep] = useState<number>(1);

  // Done column rename tooltip popover
  const [showDoneTooltip, setShowDoneTooltip] = useState<boolean>(() => {
    return !localStorage.getItem('jira_done_tooltip_dismissed');
  });

  // Top metrics summary customize banner
  const [showSummaryBanner, setShowSummaryBanner] = useState<boolean>(true);

  // Unscheduled work select for Calendar
  const [selectedUnscheduledIssue, setSelectedUnscheduledIssue] = useState<string | null>(null);

  // Custom simulation metrics for git development triggers
  const [devCommitsCount, setDevCommitsCount] = useState<number>(0);
  const [showDevTerminal, setShowDevTerminal] = useState<boolean>(true);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);

  // Interactive Form Dialog Builders
  const [isFormBuilderOpen, setIsFormBuilderOpen] = useState<boolean>(false);
  const [selectedFormTemplate, setSelectedFormTemplate] = useState<string | null>(null);
  
  // Custom interactive Form Fields
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState<IssueType>('bug');
  const [formDesc, setFormDesc] = useState('');
  const [formPriority, setFormPriority] = useState<IssuePriority>('medium');
  const [formFeatureImpact, setFormFeatureImpact] = useState('High value addition for agile engineers');
  const [formStepsToReproduce, setFormStepsToReproduce] = useState('');
  const [formExpected, setFormExpected] = useState('');

  // Sorter / Filter queries
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('all');
  const [selectedEpicFilter, setSelectedEpicFilter] = useState<string>('all');

  // Modal Issue View Control details
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  // Form Fields for manual Ticket creation
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStatus, setNewStatus] = useState<IssueStatus>('todo');
  const [newType, setNewType] = useState<IssueType>('story');
  const [newPriority, setNewPriority] = useState<IssuePriority>('medium');
  const [newEpicId, setNewEpicId] = useState<string>('');
  const [newSprintId, setNewSprintId] = useState<string>('');
  const [newPoints, setNewPoints] = useState<number>(3);
  const [newAssignee, setNewAssignee] = useState<string>(AUTHORS[0]);

  // Comments discussion text field
  const [commentText, setCommentText] = useState('');

  // Inline Quick ticket creations in timeline / boards
  const [inlineCreateTitle, setInlineCreateTitle] = useState('');
  const [inlineColumnTarget, setInlineColumnTarget] = useState<IssueStatus | null>(null);

  // Active Sprint details
  const activeSprint = useMemo(() => sprints.find(s => s.status === 'active'), [sprints]);

  // Adjust active tab state if project type shifts
  useEffect(() => {
    setActiveTab(initialTab || 'summary');
  }, [currentProject]);

  // Sync activeTab prop changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Sync activeTab state changes back to parent
  useEffect(() => {
    if (onTabChange) {
      onTabChange(activeTab);
    }
  }, [activeTab, onTabChange]);

  // Initialize Terminal Logs with standard helper strings
  useEffect(() => {
    setTerminalLogs([
      'Initialized atlaflow local secure repository wrapper...',
      'Linked branch git checkout -b feature/board-analytics',
      'Configured remote: origin https://github.com/atlassian/wekeza-core.git'
    ]);
  }, []);

  // Filter Issues
  const filteredIssues = useMemo(() => {
    return issues.filter(issue => {
      const matchSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          issue.key.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = selectedTypeFilter === 'all' || issue.type === selectedTypeFilter;
      const matchEpic = selectedEpicFilter === 'all' || issue.epicId === selectedEpicFilter;
      return matchSearch && matchType && matchEpic;
    });
  }, [issues, searchQuery, selectedTypeFilter, selectedEpicFilter]);

  // Issues mapped on current Kanban board
  const boardIssues = useMemo(() => {
    return filteredIssues;
  }, [filteredIssues]);

  // Actions
  const handleAddNewIssue = (issueDetails: {
    title: string;
    description: string;
    status: IssueStatus;
    type: IssueType;
    priority: IssuePriority;
    storyPoints: number;
    assignedTo: string;
  }) => {
    const spaceKey = currentProject?.key || 'KAN';
    const nextNumber = issues.length + 101;
    const key = `${spaceKey}-${nextNumber}`;

    const newIssue: Issue = {
      id: `issue-${Date.now()}-${Math.random()}`,
      key,
      title: issueDetails.title.trim(),
      description: issueDetails.description.trim(),
      status: issueDetails.status,
      type: issueDetails.type,
      priority: issueDetails.priority,
      epicId: null,
      sprintId: activeSprint?.id || null,
      storyPoints: issueDetails.storyPoints,
      assignedTo: issueDetails.assignedTo,
      createdAt: new Date().toISOString(),
      comments: []
    };

    onUpdateIssues([newIssue, ...issues]);
  };

  const handleCreateIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    handleAddNewIssue({
      title: newTitle,
      description: newDesc,
      status: newStatus,
      type: newType,
      priority: newPriority,
      storyPoints: Number(newPoints) || 1,
      assignedTo: newAssignee,
    });

    setNewTitle('');
    setNewDesc('');
    setNewStatus('todo');
    setNewType('story');
    setNewPriority('medium');
    setNewEpicId('');
    setNewSprintId('');
    setNewPoints(3);
    setIsCreateModalOpen(false);
  };

  const handleUpdateIssueStatus = (issueId: string, nextStatus: IssueStatus) => {
    const updated = issues.map(issue => {
      if (issue.id === issueId) {
        return { ...issue, status: nextStatus };
      }
      return issue;
    });
    onUpdateIssues(updated);
    if (selectedIssue?.id === issueId) {
      setSelectedIssue(curr => curr ? { ...curr, status: nextStatus } : null);
    }
  };

  const handleAddComment = (issueId: string) => {
    if (!commentText.trim()) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      author: AUTHORS[0],
      text: commentText.trim(),
      createdAt: new Date().toISOString()
    };

    const updated = issues.map(issue => {
      if (issue.id === issueId) {
        return {
          ...issue,
          comments: [...(issue.comments || []), newComment]
        };
      }
      return issue;
    });

    onUpdateIssues(updated);
    setCommentText('');

    const targetIssue = updated.find(i => i.id === issueId);
    if (targetIssue) setSelectedIssue(targetIssue);
  };

  const handleDeleteIssue = (issueId: string) => {
    if (confirm('Delete this issue? This action is offline-permanent.')) {
      onUpdateIssues(issues.filter(i => i.id !== issueId));
      setSelectedIssue(null);
    }
  };

  // Timeline rapid issue creation handler
  const handleTimelineInlineCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineCreateTitle.trim()) return;

    handleAddNewIssue({
      title: inlineCreateTitle,
      description: 'Quickly raised within the team timeline planning board.',
      status: 'todo',
      type: 'story',
      priority: 'medium',
      storyPoints: 3,
      assignedTo: AUTHORS[Math.floor(Math.random() * AUTHORS.length)]
    });

    setInlineCreateTitle('');
  };

  // Board rapid column issue creation handler
  const handleBoardInlineCreate = (statusVal: IssueStatus) => {
    if (!inlineCreateTitle.trim()) return;

    handleAddNewIssue({
      title: inlineCreateTitle,
      description: `Dispatched into the ${statusVal} Kanban column process.`,
      status: statusVal,
      type: 'story',
      priority: 'medium',
      storyPoints: 2,
      assignedTo: AUTHORS[Math.floor(Math.random() * AUTHORS.length)]
    });

    setInlineCreateTitle('');
    setInlineColumnTarget(null);
  };

  // Dismiss Done column reorder tooltip helper
  const handleDismissDoneTooltip = () => {
    localStorage.setItem('jira_done_tooltip_dismissed', 'true');
    setShowDoneTooltip(false);
  };

  // Simulate Git Code commits live
  const handleTriggerSimulateCommit = () => {
    const issueKeys = issues.map(i => i.key);
    const keyToCommit = issueKeys.length > 0 ? issueKeys[Math.floor(Math.random() * issueKeys.length)] : 'KAN-101';
    const commitMsg = `git commit -m "[${keyToCommit}] Refactored database schema index and optimized load metrics"`;
    
    setDevCommitsCount(prev => prev + 1);
    setTerminalLogs(prev => [
      ...prev,
      `> ${commitMsg}`,
      '✔ Pre-commit check validated (Linter: Passed)',
      '⚡ Compiling workspace bundle dist/server.cjs via esbuild...',
      '✔ Successfully built and deployed package with exit code: 0',
      `✔ Registered 1 Linked Pull Request and synced build telemetry for ${keyToCommit} on Cloud Run`
    ]);

    // Randomly complete the issue mentioned in commit! Highly interactive feedback
    const matchedIssue = issues.find(i => i.key === keyToCommit);
    if (matchedIssue && matchedIssue.status !== 'done') {
      handleUpdateIssueStatus(matchedIssue.id, 'done');
    }
  };

  // Form templates custom submission processor
  const handleFormTemplateSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    // Build description based on template selection
    let compiledDesc = formDesc;
    if (selectedFormTemplate === 'bug') {
      compiledDesc = `Steps to Reproduce:\n${formStepsToReproduce}\n\nExpected Outcome:\n${formExpected}\n\nActual behavior/Description:\n${formDesc}`;
    } else if (selectedFormTemplate === 'feature') {
      compiledDesc = `Feature Summary Details:\n${formDesc}\n\nImpact Scope:\n${formFeatureImpact}`;
    }

    handleAddNewIssue({
      title: `${selectedFormTemplate === 'bug' ? '🐛 Bug: ' : '✨ Req: '}${formTitle}`,
      description: compiledDesc,
      status: 'todo',
      type: selectedFormTemplate === 'bug' ? 'bug' : 'story',
      priority: formPriority,
      storyPoints: selectedFormTemplate === 'bug' ? 1 : 5,
      assignedTo: AUTHORS[0] // Assumes active administrator self-assigns
    });

    // Reset Form Fields
    setFormTitle('');
    setFormDesc('');
    setFormStepsToReproduce('');
    setFormExpected('');
    setIsFormBuilderOpen(false);
    setSelectedFormTemplate(null);
  };

  const handleOpenFormDetails = (tempName: string) => {
    setSelectedFormTemplate(tempName);
    setIsFormBuilderOpen(true);
    if (tempName === 'bug') {
      setFormType('bug');
      setFormTitle('Defect loading dashboard metrics list');
      setFormStepsToReproduce('1. Open Space dashboard tab\n2. Toggle quickstart lists\n3. Observe infinite state refresh');
      setFormExpected('Dashboard load completes in under 300ms');
    } else {
      setFormType('story');
      setFormTitle('Add live feedback forms for external stakeholders');
      setFormDesc('Enable quick forms collections directly within workspace project sheets.');
    }
  };

  return (
    <div className="flex-1 overflow-hidden bg-[#fafbfc] flex flex-col h-screen font-sans">
      
      {/* -------------------- MAIN JIRA HEADER -------------------- */}
      <div className="bg-white border-b border-slate-200 px-6 pt-5 shrink-0 select-none">
        
        {/* Custom Breadcrumb matching Screenshot 2 */}
        <div className="flex items-center text-[12px] text-slate-500 font-medium space-x-1.5">
          <span>Spaces</span>
          <span className="text-slate-300">/</span>
          <span className="font-bold text-slate-800 hover:underline cursor-pointer flex items-center gap-1">
            <span className="w-4 h-4 bg-blue-600 rounded-xs inline-flex items-center justify-center text-[9px] font-bold text-white">J</span>
            {currentProject?.name || 'Wekeza Bank'}
          </span>
          <span className="text-slate-300">/</span>
          <span className="font-mono bg-slate-100 border border-slate-200/50 px-1 py-0.2 text-[10px] text-slate-500 font-bold rounded">
            {currentProject?.key || 'KAN'}
          </span>
        </div>

        {/* Project Name & Actions Title bar */}
        <div className="md:flex justify-between items-center mt-2.5">
          <div className="flex items-center space-x-3">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              {currentProject?.name || 'Wekeza Bank'}
            </h2>
            <div className="flex items-center space-x-1">
              <span className="p-0.5 hover:bg-slate-100 rounded text-slate-400 cursor-pointer transition">
                <Users className="w-3.5 h-3.5" />
              </span>
              <span className="p-0.5 hover:bg-slate-100 rounded text-slate-400 cursor-pointer transition">
                <ChevronDown className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 mt-3 md:mt-0">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2 bg-[#0052cc] hover:bg-[#0747a6] text-white rounded font-bold text-xs shadow-xs flex items-center gap-1.5 transition active:scale-98 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create work item</span>
            </button>
          </div>
        </div>

        {/* -------------------- 7 MULTI-TABS GRID BAR -------------------- */}
        <div className="flex items-center justify-between border-t border-slate-100 mt-5 pt-1 overflow-x-auto scrollbar-none">
          <div className="flex space-x-6">
            
            {/* Tab: Summary */}
            <button
              onClick={() => setActiveTab('summary')}
              className={`pb-3 text-xs font-semibold relative transition-colors ${
                activeTab === 'summary' 
                  ? 'text-[#0052cc] border-b-2 border-[#0052cc]' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Summary
            </button>

            {/* Tab: Timeline */}
            <button
              onClick={() => setActiveTab('timeline')}
              className={`pb-3 text-xs font-semibold relative transition-colors ${
                activeTab === 'timeline' 
                  ? 'text-[#0052cc] border-b-2 border-[#0052cc]' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Timeline
            </button>

            {/* Tab: Board */}
            <button
              onClick={() => setActiveTab('board')}
              className={`pb-3 text-xs font-semibold relative transition-colors ${
                activeTab === 'board' 
                  ? 'text-[#0052cc] border-b-2 border-[#0052cc]' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Board
            </button>

            {/* Tab: Calendar */}
            <button
              onClick={() => setActiveTab('calendar')}
              className={`pb-3 text-xs font-semibold relative transition-colors ${
                activeTab === 'calendar' 
                  ? 'text-[#0052cc] border-b-2 border-[#0052cc]' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Calendar
            </button>

            {/* Tab: List */}
            <button
              onClick={() => setActiveTab('list')}
              className={`pb-3 text-xs font-semibold relative transition-colors ${
                activeTab === 'list' 
                  ? 'text-[#0052cc] border-b-2 border-[#0052cc]' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              List
            </button>

            {/* Tab: Forms */}
            <button
              onClick={() => setActiveTab('forms')}
              className={`pb-3 text-xs font-semibold relative transition-colors ${
                activeTab === 'forms' 
                  ? 'text-[#0052cc] border-b-2 border-[#0052cc]' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Forms
            </button>

            {/* Tab: Development */}
            <button
              onClick={() => setActiveTab('development')}
              className={`pb-3 text-xs font-semibold relative transition-colors ${
                activeTab === 'development' 
                  ? 'text-[#0052cc] border-b-2 border-[#0052cc]' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span className="flex items-center gap-1">
                Development
                <span className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-1 rounded-xs border border-amber-200">Beta</span>
              </span>
            </button>

            <span className="pb-3 text-xs font-semibold text-slate-300 hidden sm:inline select-none">|</span>

            {/* More option trigger */}
            <button className="pb-3 text-xs font-semibold text-slate-400 hover:text-slate-650 flex items-center gap-1">
              <span>More 4</span>
              <Plus className="w-3 h-3 text-slate-400" />
            </button>

          </div>

          <div className="pb-3 hidden md:flex items-center space-x-1.5 self-end">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-semibold">Active Board Pipeline</span>
          </div>
        </div>

      </div>

      {/* -------------------- SHARED FILTER BAR CODES -------------------- */}
      <div className="bg-white border-b border-slate-200 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0 select-none">
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Quick Search */}
          <div className="relative w-60">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search active workboard..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-[11px] border border-slate-200 hover:border-slate-300 rounded pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition"
            />
          </div>

          {/* Type Filtering */}
          <select
            value={selectedTypeFilter}
            onChange={(e) => setSelectedTypeFilter(e.target.value)}
            className="text-[11px] font-semibold bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer rounded py-1.5 px-2.5 text-slate-650 focus:outline-none"
          >
            <option value="all">Any issue types</option>
            <option value="story">Stories only</option>
            <option value="bug">Bugs only</option>
            <option value="task">Technical Tasks</option>
          </select>

          {/* Epic Tagging filter */}
          <select
            value={selectedEpicFilter}
            onChange={(e) => setSelectedEpicFilter(e.target.value)}
            className="text-[11px] font-semibold bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer rounded py-1.5 px-2.5 text-slate-650 focus:outline-none"
          >
            <option value="all">All Epics</option>
            {EPICS.map(epic => (
              <option key={epic.id} value={epic.id}>{epic.name}</option>
            ))}
          </select>

        </div>

        <div className="flex items-center space-x-1.5">
          <span className="text-[11px] text-slate-400 font-medium font-mono">Assigned:</span>
          <div className="flex -space-x-1 overflow-hidden">
            <div className="inline-block h-5 w-5 rounded-full ring-2 ring-white bg-[#0052cc] text-[8px] font-black font-mono text-white flex items-center justify-center cursor-pointer" title="Emma Denyire">ED</div>
            <div className="inline-block h-5 w-5 rounded-full ring-2 ring-white bg-emerald-600 text-[8px] font-black font-mono text-white flex items-center justify-center cursor-pointer" title="Linter Guard">LG</div>
            <div className="inline-block h-5 w-5 rounded-full ring-2 ring-white bg-slate-700 text-[8px] font-black font-mono text-white flex items-center justify-center cursor-pointer font-bold" title="Team Pool">+</div>
          </div>
        </div>
      </div>


      {/* -------------------- MULTI VIEWS SCROLLER CONTAINER -------------------- */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative">
        
        {/* VIEW SCROLLABLE SUBSECTION */}
        <div className="flex-1 overflow-y-auto p-6 min-h-0">
          
          {/* ===================== TAB 1: SUMMARY TAB ===================== */}
          {activeTab === 'summary' && (
            <div className="space-y-6">
              
              {/* Customize your Reports view Alert Banner */}
              {showSummaryBanner && (
                <div className="bg-blue-50/70 border border-blue-200/60 rounded-lg p-4 flex justify-between items-start">
                  <div className="flex space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                      <span className="text-blue-600 font-extrabold text-xs font-mono">i</span>
                    </div>
                    <div>
                      <h4 className="text-[13px] font-semibold text-slate-850">Customize your Reports view to suit your space.</h4>
                      <p className="text-xs text-slate-550 mt-0.5">
                        Head to the Reports tab to easily customize charts and widgets for a dashboard tailored to your space.
                      </p>
                      <div className="flex items-center space-x-2 mt-2">
                        <button 
                          type="button"
                          onClick={() => alert('This triggers custom analytical reports configuration.')}
                          className="text-xs font-semibold text-[#0052cc] hover:underline cursor-pointer"
                        >
                          Take me to Reports
                        </button>
                        <span className="text-slate-300 text-xs">•</span>
                        <button 
                          type="button"
                          onClick={() => setShowSummaryBanner(false)}
                          className="text-xs text-slate-400 hover:text-slate-600 font-medium cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Row of 4 metric cards (from Screenshot 1) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Completed Card */}
                <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-4 shadow-2xs">
                  <div className="w-9 h-9 rounded-full bg-slate-150/40 border border-slate-200/50 flex items-center justify-center shrink-0">
                    <CheckCircle className="w-4.5 h-4.5 text-slate-600" />
                  </div>
                  <div>
                    <div className="flex items-baseline">
                      <span className="text-xl font-bold text-slate-900">
                        {issues.filter(i => i.status === 'done').length}
                      </span>
                      <span className="text-xs font-normal text-slate-600 ml-1.5">completed</span>
                    </div>
                    <span className="text-[10.5px] text-slate-400 font-medium block mt-0.5">in the last 7 days</span>
                  </div>
                </div>

                {/* 2. Updated Card */}
                <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-4 shadow-2xs">
                  <div className="w-9 h-9 rounded-full bg-slate-150/40 border border-slate-200/50 flex items-center justify-center shrink-0">
                    <span className="text-slate-600">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </span>
                  </div>
                  <div>
                    <div className="flex items-baseline">
                      <span className="text-xl font-bold text-slate-900">
                        {issues.filter(i => i.status === 'inprogress' || i.status === 'review').length}
                      </span>
                      <span className="text-xs font-normal text-slate-600 ml-1.5">updated</span>
                    </div>
                    <span className="text-[10.5px] text-slate-400 font-medium block mt-0.5">in the last 7 days</span>
                  </div>
                </div>

                {/* 3. Created Card */}
                <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-4 shadow-2xs">
                  <div className="w-9 h-9 rounded-full bg-slate-150/40 border border-slate-200/50 flex items-center justify-center shrink-0">
                    <span className="text-slate-655">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                    </span>
                  </div>
                  <div>
                    <div className="flex items-baseline">
                      <span className="text-xl font-bold text-slate-900">
                        {issues.length}
                      </span>
                      <span className="text-xs font-normal text-slate-600 ml-1.5">created</span>
                    </div>
                    <span className="text-[10.5px] text-slate-400 font-medium block mt-0.5">in the last 7 days</span>
                  </div>
                </div>

                {/* 4. Due Soon Card */}
                <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-4 shadow-2xs">
                  <div className="w-9 h-9 rounded-full bg-slate-150/40 border border-slate-200/50 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-slate-600" />
                  </div>
                  <div>
                    <div className="flex items-baseline">
                      <span className="text-xl font-bold text-slate-900">
                        {issues.filter(i => i.priority === 'high' && i.status !== 'done').length}
                      </span>
                      <span className="text-xs font-normal text-slate-600 ml-1.5">due soon</span>
                    </div>
                    <span className="text-[10.5px] text-slate-400 font-medium block mt-0.5">in the next 7 days</span>
                  </div>
                </div>
              </div>

              {/* Main Content Rows exactly from Screenshots */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-4">
                
                {/* ==================== ROW 1 LEFT: STATUS OVERVIEW ==================== */}
                <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-3xs flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center pb-2">
                      <h3 className="text-[14px] font-bold text-slate-800">Status overview</h3>
                    </div>
                    <p className="text-xs text-slate-400 leading-normal mb-8">
                      The status overview for this space will display here after you{' '}
                      <span 
                        className="text-[#0052cc] hover:underline cursor-pointer font-medium" 
                        onClick={() => setIsCreateModalOpen(true)}
                      >
                        create some work items
                      </span>
                    </p>
                  </div>

                  {/* Centered Large "0" and "Total work items" matching Screenshot 2 */}
                  <div className="flex flex-col items-center justify-center py-6">
                    <span className="text-5xl font-light text-slate-900">{issues.length}</span>
                    <span className="text-xs text-slate-400 mt-2 font-medium">Total work items</span>
                  </div>

                  {/* Optional miniature graph chart of actual state distributions if items exist */}
                  {issues.length > 0 && (
                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                        {(['todo', 'inprogress', 'done'] as IssueStatus[]).map(st => {
                          const count = issues.filter(i => i.status === st).length;
                          const pct = issues.length > 0 ? (count / issues.length) * 100 : 0;
                          const bg = st === 'todo' ? 'bg-slate-300' : st === 'inprogress' ? 'bg-blue-500' : 'bg-green-500';
                          return (
                            <div key={st} style={{ width: `${pct}%` }} className={`${bg} h-full transition-all`} title={`${st}: ${count}`} />
                          );
                        })}
                      </div>
                      <div className="flex justify-between mt-2.5 text-[10px] font-bold tracking-tight text-slate-500 font-mono">
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-slate-300 animate-pulse"></span> To Do ({issues.filter(i => i.status === 'todo').length})</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-blue-500"></span> In Progress ({issues.filter(i => i.status === 'inprogress').length})</span>
                        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-green-500"></span> Done ({issues.filter(i => i.status === 'done').length})</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* ==================== ROW 1 RIGHT: SPACE ACTIVITY FEED (Screenshot 2) ==================== */}
                <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-3xs flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center pb-2">
                      <h3 className="text-[14px] font-bold text-slate-800">Recent activity</h3>
                    </div>
                  </div>

                  {issues.length > 0 ? (
                    <div className="space-y-3.5 py-4 max-h-[160px] overflow-y-auto pr-1">
                      {issues.slice(0, 4).map((iss, index) => (
                        <div key={iss.id} className="flex space-x-3 text-xs leading-relaxed border-b border-slate-50 pb-2.5 items-start">
                          <span className="h-6 w-6 rounded-full bg-blue-55 text-blue-650 flex items-center justify-center font-bold text-[10px] border border-blue-10/40 shrink-0 uppercase">
                            {iss.assignedTo.substring(0,2)}
                          </span>
                          <div className="flex-1 min-w-0 font-sans">
                            <p className="text-slate-700 font-normal">
                              <span className="font-semibold text-slate-900">{iss.assignedTo}</span> updated issue <span className="font-mono bg-slate-100 px-1 rounded text-slate-600 font-semibold">{iss.key}</span>
                            </p>
                            <h4 className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">{iss.title}</h4>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10 flex flex-col items-center justify-center">
                      <div className="relative w-16 h-12 bg-slate-50 border border-slate-200 rounded-md shadow-2xs flex items-center justify-center mb-3">
                        <div className="absolute w-8 h-8 -top-1 bg-white border border-slate-200 rounded shadow-3xs flex items-center justify-center">
                          <Check className="w-4 h-4 text-blue-600" />
                        </div>
                      </div>
                      <h4 className="text-xs font-bold text-slate-700">No activity yet</h4>
                      <p className="text-[11px] text-slate-400 text-center max-w-[280px] mt-1 leading-normal">
                        Create a few work items and invite some teammates to your space to see your space activity.
                      </p>
                    </div>
                  )}

                  <div className="border-t border-slate-100 pt-3 flex justify-end">
                    <button 
                      type="button"
                      onClick={() => {
                        handleAddNewIssue({
                          title: 'Setup production database migrations pipeline',
                          description: 'Initial database bootstrap deployment spec.',
                          status: 'inprogress',
                          type: 'task',
                          priority: 'high',
                          storyPoints: 5,
                          assignedTo: AUTHORS[0]
                        });
                      }}
                      className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-205 rounded text-xs font-bold text-slate-700 transition cursor-pointer"
                    >
                      Preload Sample Issue
                    </button>
                  </div>
                </div>

                {/* ==================== ROW 2 LEFT: PRIORITY BREAKDOWN (Screenshot 3) ==================== */}
                <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-3xs flex flex-col justify-between">
                  <div>
                    <h3 className="text-[14px] font-bold text-slate-800">Priority breakdown</h3>
                    <p className="text-xs text-slate-400 leading-normal mt-0.5">
                      Get a holistic view of how work is being prioritized.{' '}
                      <span className="text-[#0052cc] hover:underline cursor-pointer font-medium">
                        How to manage priorities for projects
                      </span>
                    </p>

                    {/* Highly stylized graph visual mapping priorities */}
                    <div className="mt-8 h-32 relative flex items-end justify-between pr-4 pl-8 border-b border-l border-slate-200 pb-1 font-mono text-[9px] text-slate-400 select-none">
                      
                      {/* Grid Ticks */}
                      <div className="absolute left-[-22px] top-0 bottom-0 flex flex-col justify-between h-full select-none text-right">
                        <span>3</span>
                        <span>2</span>
                        <span>1</span>
                        <span>0</span>
                      </div>

                      {/* Horizonal ticks / bars */}
                      {(['highest', 'high', 'medium', 'low', 'lowest'] as string[]).map(pr => {
                        // Count issues in priority
                        const count = issues.filter(i => i.priority === (pr === 'highest' ? 'high' : pr === 'lowest' ? 'low' : pr)).length;
                        // Max issue reference count for scale is 3-4
                        const heightPct = Math.min(100, Math.max(5, (count / 3) * 100));
                        
                        // Map colors to match the priority
                        const bg = 
                          pr === 'highest' ? 'bg-rose-500' :
                          pr === 'high' ? 'bg-orange-400' :
                          pr === 'medium' ? 'bg-amber-400' :
                          pr === 'low' ? 'bg-blue-400' : 'bg-slate-350';

                        return (
                          <div key={pr} className="flex-1 flex flex-col items-center group relative h-full justify-end px-2">
                            <div 
                              style={{ height: `${heightPct}%` }} 
                              className={`w-full max-w-[28px] ${bg} rounded-t-xs transition-all relative flex justify-center`}
                            >
                              {/* Count display labels */}
                              <span className="absolute -top-4 font-bold text-slate-700 text-[10px] opacity-100">
                                {count}
                              </span>
                            </div>
                            {/* X-Label */}
                            <span className="absolute bottom-[-18px] text-[9.5px] capitalize text-slate-500 font-sans tracking-tight">
                              {pr === 'highest' ? 'Highest' : pr === 'lowest' ? 'Lowest' : pr}
                            </span>
                          </div>
                        );
                      })}

                    </div>
                    {/* Padding compensation */}
                    <div className="h-4"></div>
                  </div>
                </div>

                {/* ==================== ROW 2 RIGHT: TYPES OF WORK (Screenshot 3) ==================== */}
                <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-3xs flex flex-col justify-between">
                  <div>
                    <h3 className="text-[14px] font-bold text-slate-800">Types of work</h3>
                    <p className="text-xs text-slate-400 leading-normal mt-0.5">
                      Create some work items to view a breakdown of total work by work type.{' '}
                      <span className="text-[#0052cc] hover:underline cursor-pointer font-medium">
                        What are work types?
                      </span>
                    </p>

                    {/* Two-columns table mapping Epic, Task, Subtask distribution */}
                    <div className="mt-6 space-y-4">
                      
                      <div className="grid grid-cols-6 text-[10.5px] font-bold text-slate-400 border-b border-slate-100 pb-1 select-none">
                        <span className="col-span-2">Type</span>
                        <span className="col-span-4">Distribution</span>
                      </div>

                      {/* Row 1: Epic */}
                      <div className="grid grid-cols-6 items-center text-xs">
                        <div className="col-span-2 flex items-center space-x-2">
                          <span className="w-5 h-5 rounded bg-purple-50 flex items-center justify-center text-[10px] text-purple-600 font-black">⚡</span>
                          <span className="font-semibold text-slate-700">Epic</span>
                        </div>
                        <div className="col-span-4 flex items-center gap-3">
                          <div className="flex-1 h-3 bg-slate-100 rounded overflow-hidden">
                            <div className="h-full bg-purple-600 rounded transition-all w-[0%]"></div>
                          </div>
                          <span className="font-mono text-[11px] font-bold text-slate-450">0%</span>
                        </div>
                      </div>

                      {/* Row 2: Task */}
                      <div className="grid grid-cols-6 items-center text-xs">
                        <div className="col-span-2 flex items-center space-x-2">
                          <span className="w-5 h-5 rounded bg-blue-50 flex items-center justify-center text-[11px] text-blue-600 font-bold">&#9745;</span>
                          <span className="font-semibold text-slate-700">Task</span>
                        </div>
                        <div className="col-span-4 flex items-center gap-3">
                          {/* Computes Task Ratio details */}
                          {(() => {
                            const taskCount = issues.filter(i => i.type === 'task' || i.type === 'story' || i.type === 'bug').length;
                            const pct = issues.length > 0 ? Math.round((taskCount / issues.length) * 100) : 0;
                            return (
                              <>
                                <div className="flex-1 h-3 bg-slate-100 rounded overflow-hidden">
                                  <div style={{ width: `${pct}%` }} className="h-full bg-blue-500 rounded transition-all"></div>
                                </div>
                                <span className="font-mono text-[11px] font-bold text-slate-500">{pct}%</span>
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Row 3: Subtask */}
                      <div className="grid grid-cols-6 items-center text-xs">
                        <div className="col-span-2 flex items-center space-x-2">
                          <span className="w-5 h-5 rounded bg-teal-50 flex items-center justify-center text-[11px] text-teal-650 font-black">&#10150;</span>
                          <span className="font-semibold text-slate-700">Subtask</span>
                        </div>
                        <div className="col-span-4 flex items-center gap-3">
                          <div className="flex-1 h-3 bg-slate-100 rounded overflow-hidden">
                            <div className="h-full bg-teal-500 rounded transition-all w-[0%]"></div>
                          </div>
                          <span className="font-mono text-[11px] font-bold text-slate-450">0%</span>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

                {/* ==================== ROW 3 LEFT: TEAM WORKLOAD (Screenshot 4) ==================== */}
                <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-3xs flex flex-col justify-between">
                  <div>
                    <h3 className="text-[14px] font-bold text-slate-800">Team workload</h3>
                    <p className="text-xs text-slate-400 leading-normal mt-0.5">
                      To monitor the capacity of your team,{' '}
                      <span className="text-[#0052cc] hover:underline cursor-pointer font-medium">
                        create some work items
                      </span>
                    </p>

                    <div className="mt-6 space-y-4">
                      
                      <div className="grid grid-cols-6 text-[10.5px] font-bold text-slate-400 border-b border-slate-100 pb-1 select-none">
                        <span className="col-span-2">Assignee</span>
                        <span className="col-span-4">Work distribution</span>
                      </div>

                      {/* Unassigned Work Row */}
                      <div className="grid grid-cols-6 items-center text-xs">
                        <div className="col-span-2 flex items-center space-x-2">
                          {/* Gray profile silhouette avatar */}
                          <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[9px] text-slate-400 font-bold font-mono">?</div>
                          <span className="font-semibold text-slate-700">Unassigned / Demo</span>
                        </div>
                        <div className="col-span-4 flex items-center gap-3">
                          {(() => {
                            const total = issues.length;
                            const pct = total > 0 ? 100 : 0;
                            return (
                              <>
                                <div className="flex-1 h-3 bg-slate-100 rounded overflow-hidden">
                                  <div style={{ width: `${pct}%` }} className="h-full bg-slate-400 rounded transition-all"></div>
                                </div>
                                <span className="font-mono text-[11px] font-bold text-slate-500">{total} items</span>
                              </>
                            );
                          })()}
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

                {/* ==================== ROW 3 RIGHT: EPIC PROGRESS CARD (Screenshot 4) ==================== */}
                <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-3xs flex flex-col justify-between">
                  <div>
                    <h3 className="text-[14px] font-bold text-slate-800">Epic progress</h3>
                    <p className="text-xs text-slate-400 leading-normal mt-0.5">
                      Use epics to track larger initiatives in your space.{' '}
                      <span className="text-[#0052cc] hover:underline cursor-pointer font-medium">
                        What is an epic?
                      </span>
                    </p>
                  </div>

                  {/* Visual empty state matching Screenshot 4 exactly */}
                  <div className="flex flex-col items-center justify-center py-6 select-none">
                    <div 
                      type="button"
                      onClick={() => alert("Creating simulated epic workspace category. Epic details will align in progress bar layout.")}
                      className="w-9 h-9 bg-[#0052cc] rounded-full flex items-center justify-center text-white shrink-0 mb-3 block shadow-sm cursor-pointer hover:scale-105 transition"
                    >
                      <span className="text-lg font-black font-sans">+</span>
                    </div>
                    <span className="text-xs font-bold text-slate-755 block">Epic progress</span>
                    <p className="text-[11px] text-slate-400 text-center max-w-[300px] mt-1.5 leading-normal">
                      Use epics to track larger initiatives in your space. Learn more on epics setups.
                    </p>
                  </div>

                  <div className="h-2"></div>
                </div>

              </div>
              
            </div>
          )}

          {/* ===================== TAB 2: TIMELINE TAB ===================== */}
          {activeTab === 'timeline' && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-3xs overflow-hidden">
              
              <div className="p-4 border-b border-slate-150 flex items-center justify-between bg-slate-50 select-none">
                <div className="flex items-center space-x-2">
                  <span className="h-2 w-2 rounded bg-indigo-500"></span>
                  <span className="text-xs font-bold text-slate-700">Gantt Milestone Planner</span>
                </div>
                <div className="flex text-[10px] font-bold text-slate-400 space-x-2.5">
                  <span className="text-blue-600">April</span>
                  <span className="text-indigo-650 border-b-2 border-indigo-500">May</span>
                  <span>June</span>
                  <span>July</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-150 h-[480px]">
                
                {/* Left column - list of items (cols 1-5) */}
                <div className="md:col-span-5 flex flex-col justify-between h-full bg-slate-50/20 min-h-0">
                  <div className="overflow-y-auto flex-1 divide-y divide-slate-100">
                    {issues.map((iss, index) => {
                      const color = 
                        iss.type === 'bug' ? 'border-l-4 border-rose-500' :
                        iss.type === 'story' ? 'border-l-4 border-blue-500' :
                        'border-l-4 border-slate-400';
                      return (
                        <div 
                          key={iss.id} 
                          onClick={() => setSelectedIssue(iss)}
                          className={`p-3 hover:bg-slate-50 cursor-pointer flex items-center justify-between text-xs transition ${color}`}
                        >
                          <div className="min-w-0 flex-1 pr-2">
                            <span className="text-[9.5px] font-mono text-slate-400 font-bold tracking-wider">{iss.key}</span>
                            <h4 className="font-semibold text-slate-800 truncate leading-snug mt-0.5">{iss.title}</h4>
                          </div>
                          <span className="px-1.5 py-0.5 text-[8.5px] font-bold font-mono tracking-tight text-slate-500 hover:text-indigo-600 transition truncate underline block shrink-0 capitalize">
                            {iss.status}
                          </span>
                        </div>
                      );
                    })}

                    {issues.length === 0 && (
                      <div className="p-8 text-center text-slate-400 text-xs">No active workload rows calculated.</div>
                    )}
                  </div>

                  {/* TIMELINE INLINE TICKET GENERATION FORM */}
                  <form onSubmit={handleTimelineInlineCreate} className="p-3 border-t border-slate-150 bg-white">
                    <div className="relative">
                      <Plus className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      <input 
                        type="text"
                        placeholder="What needs to be done? Press enter"
                        value={inlineCreateTitle}
                        onChange={(e) => setInlineCreateTitle(e.target.value)}
                        className="w-full text-xs pl-8 pr-3.5 py-2 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 rounded font-medium"
                      />
                    </div>
                  </form>
                </div>

                {/* Right column - visual Gantt bar mockup (cols 6-12) */}
                <div className="md:col-span-7 p-4 bg-white overflow-y-auto relative min-h-0 select-none">
                  
                  {/* Monthly division columns lines */}
                  <div className="absolute inset-0 grid grid-cols-4 pointer-events-none divide-x divide-slate-100 opacity-60">
                    <div />
                    <div />
                    <div />
                    <div />
                  </div>

                  {/* Today tracker vertical blue line in column 2 (May) */}
                  <div className="absolute left-[34%] top-0 bottom-0 w-[2px] bg-blue-500/80 z-10 pointer-events-none" title="Today Tracker May 2026">
                    <span className="absolute top-1 left-1 bg-blue-500 text-white font-mono text-[7px] font-bold px-1 rounded shadow-3xs">Today</span>
                  </div>

                  <div className="relative z-15 space-y-[41px] pt-1">
                    {issues.map((iss, index) => {
                      // Compute mock starting offsets based on keys
                      const keyNum = Number(iss.key.split('-')[1]) || 101;
                      const offsetPercent = Math.max(10, (keyNum * 77) % 65);
                      const widthPercent = Math.max(20, (keyNum * 49) % 35);
                      
                      const barColor = 
                        iss.status === 'done' ? 'bg-emerald-500' :
                        iss.type === 'bug' ? 'bg-rose-400' :
                        iss.type === 'story' ? 'bg-[#0052cc]' :
                        'bg-slate-400';

                      return (
                        <div key={iss.id} className="h-6 relative group select-none">
                          <div 
                            style={{ left: `${offsetPercent}%`, width: `${widthPercent}%` }}
                            className={`absolute top-0.5 h-5 rounded-md ${barColor} shadow-3xs hover:shadow-2xs transition-all duration-200 cursor-pointer flex items-center justify-between px-2 text-white font-mono text-[8px] font-bold`}
                            title={`${iss.key}: ${iss.title}`}
                          >
                            <span className="truncate pr-1">{iss.key}</span>
                            <span className={`h-2 w-2 rounded-full ${iss.status === 'done' ? 'bg-emerald-300' : 'bg-white/40'}`}></span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>

              </div>

            </div>
          )}


          {/* ===================== TAB 3: BOARD TAB ===================== */}
          {activeTab === 'board' && (
            <div className="space-y-6">
              
              {/* DONE column tooltip popover pointed in Screenshot 3 */}
              {showDoneTooltip && (
                <div className="bg-indigo-950 border border-slate-750 text-white rounded-lg p-3.5 shadow-2xl max-w-sm absolute right-36 top-16 z-30 animate-bounce-slow">
                  <div className="flex justify-between items-start gap-3">
                    <h4 className="text-xs font-bold leading-normal">
                      Rename, reorder, or add new columns to match your team's workflow.
                    </h4>
                    <button 
                      onClick={handleDismissDoneTooltip}
                      className="text-slate-400 hover:text-white shrink-0 p-0.5"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-700">
                    <span className="text-[9px] font-mono text-indigo-300">AtlaFlow Workspace Controls</span>
                    <button 
                      onClick={handleDismissDoneTooltip}
                      className="text-[10px] font-bold text-sky-400 hover:text-sky-300"
                    >
                      Got it
                    </button>
                  </div>
                </div>
              )}

              {/* Status Lanes boards columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                
                {(['todo', 'inprogress', 'done'] as IssueStatus[]).map(statusVal => {
                  const colIssues = boardIssues.filter(i => i.status === statusVal);
                  const isTargeting = inlineColumnTarget === statusVal;

                  const titleLabel = 
                    statusVal === 'todo' ? 'TO DO' :
                    statusVal === 'inprogress' ? 'IN PROGRESS' : 'DONE';
                  
                  return (
                    <div 
                      key={statusVal} 
                      className="bg-slate-100/90 rounded-lg p-3 border border-slate-200/45 min-h-[440px]"
                    >
                      
                      {/* Column Header */}
                      <div className="flex items-center justify-between mb-4 px-1 select-none">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-extrabold text-[11px] text-slate-500 tracking-wider">
                            {titleLabel}
                          </span>
                          {statusVal === 'done' && (
                            <div className="h-3.5 w-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[8px] shrink-0 font-bold">
                              ✓
                            </div>
                          )}
                          <span className="text-[10px] font-bold text-slate-400 font-mono bg-white/70 border px-1.5 py-0.2 rounded">
                            {colIssues.length}
                          </span>
                        </div>

                        <span className="text-[14px] text-slate-400 font-bold hover:text-slate-600 cursor-pointer">
                          •••
                        </span>
                      </div>

                      {/* Column Cards scrollers */}
                      <div className="space-y-3">
                        {colIssues.map(iss => (
                          <div 
                            key={iss.id} 
                            onClick={() => setSelectedIssue(iss)}
                            className="bg-white border border-slate-200 hover:border-blue-500 rounded p-3.5 shadow-3xs hover:shadow-2xs cursor-pointer transition relative group select-none"
                          >
                            <h4 className="text-xs font-semibold text-slate-800 leading-snug break-words group-hover:text-[#0052cc] transition">
                              {iss.title}
                            </h4>

                            <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-3">
                              
                              <div className="flex items-center space-x-1">
                                <span className="text-[9px] font-mono text-slate-400 bg-slate-100 border border-slate-200/50 px-1 py-0.2 rounded font-bold">
                                  {iss.key}
                                </span>
                                <span className={`text-[9px] font-mono px-1 py-0.2 rounded font-bold uppercase ${
                                  iss.priority === 'high' ? 'bg-rose-50 text-rose-700' :
                                  iss.priority === 'medium' ? 'bg-amber-50 text-amber-700' :
                                  'bg-slate-50 text-slate-500'
                                }`}>
                                  {iss.priority}
                                </span>
                              </div>

                              <div className="flex items-center space-x-1 w-fit shrink-0">
                                {iss.comments?.length > 0 && (
                                  <div className="flex items-center space-x-0.5 text-slate-400 mr-1.5">
                                    <MessageSquare className="w-2.5 h-2.5" />
                                    <span className="text-[8.5px] font-mono">{iss.comments.length}</span>
                                  </div>
                                )}
                                <span className="text-[9px] font-bold font-mono text-slate-500 h-4.5 min-w-4.5 bg-slate-100 border border-slate-200 flex items-center justify-center rounded-full leading-none p-0.5">
                                  {iss.storyPoints || 3}
                                </span>
                              </div>

                            </div>
                          </div>
                        ))}

                        {/* Interactive inline ticket generation */}
                        {isTargeting ? (
                          <div className="bg-white p-2 rounded shadow-3xs border border-[#0052cc]">
                            <input 
                              type="text"
                              placeholder="Type item title..."
                              value={inlineCreateTitle}
                              onChange={(e) => setInlineCreateTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleBoardInlineCreate(statusVal);
                              }}
                              className="w-full text-xs p-1 focus:outline-none border-b focus:border-blue-500"
                              autoFocus
                            />
                            <div className="flex justify-end gap-1.5 mt-2">
                              <button 
                                onClick={() => setInlineColumnTarget(null)}
                                className="text-[10px] text-slate-400 px-2 py-0.5 font-bold hover:text-slate-600"
                              >
                                Cancel
                              </button>
                              <button 
                                onClick={() => handleBoardInlineCreate(statusVal)}
                                className="text-[10px] bg-[#0052cc] text-white px-2 py-0.5 font-bold rounded"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button 
                            onClick={() => {
                              setInlineColumnTarget(statusVal);
                              setInlineCreateTitle('');
                            }}
                            className="w-full text-left py-2 px-3 text-slate-500 hover:text-slate-800 hover:bg-slate-200/55 rounded-md text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Create work item</span>
                          </button>
                        )}

                        {colIssues.length === 0 && (
                          <div className="border border-dashed border-slate-200 text-slate-400 text-[10.5px] rounded-lg text-center py-10 my-4 select-none">
                            Nothing in this view column
                          </div>
                        )}

                      </div>

                    </div>
                  );
                })}

              </div>

            </div>
          )}


          {/* ===================== TAB 4: CALENDAR TAB ===================== */}
          {activeTab === 'calendar' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Calendar Grid on the left (cols 1-8) */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 shadow-3xs select-none">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4.5 h-4.5 text-blue-600" />
                    <h3 className="text-sm font-extrabold text-slate-800">May 2026</h3>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border text-xs font-bold rounded">Today</button>
                    <button className="p-1 hover:bg-slate-50 rounded select-none">‹</button>
                    <button className="p-1 hover:bg-slate-100 rounded select-none">›</button>
                  </div>
                </div>

                {/* 5-week simulation grid for May 2026 */}
                <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10.5px] text-slate-400 pb-1 uppercase tracking-wide">
                  <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                </div>

                <div className="grid grid-cols-7 gap-1 border-t border-slate-100 pt-1.5 h-[340px]">
                  {/* Generate May calendar days starting Friday 1 */}
                  {Array.from({ length: 35 }).map((_, index) => {
                    const dayNo = index - 3; // Offset days to align starting Friday
                    const isValid = dayNo >= 1 && dayNo <= 31;
                    
                    // Filter issues scheduled on this particular simulated offset day
                    const isEven = dayNo % 5 === 0;
                    const mockedDayIssues = isValid && isEven ? issues.slice(0, 1) : [];

                    return (
                      <div 
                        key={index} 
                        onClick={() => {
                          if (isValid && selectedUnscheduledIssue) {
                            // Assign simulated scheduled date/alert
                            const target = issues.find(i => i.id === selectedUnscheduledIssue);
                            if (target) {
                              alert(`Assigned work item ${target.key} to May ${dayNo}, 2026!`);
                              setSelectedUnscheduledIssue(null);
                            }
                          }
                        }}
                        className={`bg-slate-50/50 hover:bg-slate-100 border border-slate-100 rounded p-1.5 text-left flex flex-col justify-between cursor-pointer transition ${
                          isValid ? 'opacity-100' : 'opacity-30'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-slate-600">{isValid ? dayNo : ''}</span>
                        
                        {mockedDayIssues.map(iss => (
                          <div 
                            key={iss.id} 
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedIssue(iss);
                            }}
                            className="bg-blue-600 text-white truncate px-1 py-0.2 rounded-xs text-[8px] font-bold mt-1 max-w-full font-mono"
                            title={iss.title}
                          >
                            {iss.key}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Unscheduled work list on the right (cols 9-12) */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-3xs flex flex-col justify-between">
                <div>
                  <div className="border-b border-slate-150 pb-3 mb-3">
                    <h4 className="text-xs font-black text-slate-800">Unscheduled work</h4>
                    <p className="text-[10.5px] text-slate-400 mt-1 leading-normal">
                      Select below or drag item onto calendar days to schedule.
                    </p>
                  </div>

                  <div className="space-y-2 mt-2.5 max-h-[240px] overflow-y-auto pr-1">
                    {issues.map(iss => (
                      <div 
                        key={iss.id} 
                        onClick={() => setSelectedUnscheduledIssue(iss.id)}
                        className={`p-2.5 rounded-lg border text-xs cursor-pointer transition ${
                          selectedUnscheduledIssue === iss.id 
                            ? 'border-blue-600 bg-blue-50/20' 
                            : 'border-slate-150 hover:border-slate-350 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-slate-700 font-mono text-[9px]">{iss.key}</span>
                          <span className="text-[8px] uppercase bg-slate-100 px-1 py-0.2 rounded text-slate-500 font-bold">{iss.priority}</span>
                        </div>
                        <h5 className="font-semibold text-slate-800 truncate">{iss.title}</h5>
                      </div>
                    ))}
                    
                    {issues.length === 0 && (
                      <p className="text-[11px] text-slate-400 italic">No tickets scheduled.</p>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-4">
                  <p className="text-[9.5px] text-slate-500 leading-normal">
                    💡 Clicking on a list ticket aligns it as the active item. Afterwards, click on any empty calendar day box to schedule.
                  </p>
                </div>

              </div>

            </div>
          )}


          {/* ===================== TAB 5: LIST TAB ===================== */}
          {activeTab === 'list' && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-3xs overflow-hidden">
              
              <div className="p-4 bg-slate-50 border-b border-slate-150 flex justify-between items-center select-none">
                <span className="text-xs font-bold text-slate-700">Project list details sheet</span>
                <span className="text-[10px] font-mono text-slate-400 font-semibold">{issues.length} rows</span>
              </div>

              {issues.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100/50 border-b border-slate-200 text-slate-500 font-bold select-none">
                        <th className="p-3">Work Key</th>
                        <th className="p-3">Summary Title</th>
                        <th className="p-3">Assignee</th>
                        <th className="p-3">Priority</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {issues.map(iss => (
                        <tr 
                          key={iss.id} 
                          className="hover:bg-slate-50/50 cursor-pointer group transition"
                          onClick={() => setSelectedIssue(iss)}
                        >
                          <td className="p-3 font-bold font-mono text-slate-400 group-hover:text-blue-600 transition">
                            {iss.key}
                          </td>
                          <td className="p-3 font-semibold text-slate-800 truncate max-w-sm">
                            {iss.title}
                          </td>
                          <td className="p-3 text-slate-600 font-medium">{iss.assignedTo}</td>
                          <td className="p-3 text-slate-500">
                            <span className="px-1.5 py-0.5 text-[10px] bg-slate-100 border rounded font-mono font-bold uppercase">
                              {iss.priority}
                            </span>
                          </td>
                          <td className="p-3 capitalize text-slate-704 font-bold">{iss.status}</td>
                          <td className="p-3">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteIssue(iss.id);
                              }}
                              className="text-rose-500 hover:text-rose-700 font-bold hover:underline"
                            >
                              Purge
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-16 flex flex-col items-center justify-center">
                  <div className="h-12 w-12 bg-slate-100 border-2 border-slate-200 text-slate-350 rounded-full flex items-center justify-center mb-3">
                    ✕
                  </div>
                  <h4 className="text-xs font-black text-slate-800">There's nothing matching your search</h4>
                  <p className="text-[11px] text-slate-400 max-w-[280px] text-center mt-1 leading-normal">
                    Clear the keyword queries or type key values inside filters to generate matching list records.
                  </p>
                </div>
              )}

            </div>
          )}


          {/* ===================== TAB 6: FORMS TAB ===================== */}
          {activeTab === 'forms' && (
            <div className="space-y-6">
              
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-3xs md:flex items-center justify-between gap-6">
                <div className="space-y-2 max-w-lg">
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">The simple way to collect and track work requests</h3>
                  <p className="text-xs text-slate-500 leading-normal">
                    Use forms to seamlessly collect work from stakeholder requests. Compiled tickets display instantly on your boards columns ready for development.
                  </p>
                </div>

                {/* Styled checkmarks illustration */}
                <div className="w-24 h-24 bg-blue-50 text-[#0052cc] rounded-full border-4 border-white shadow-md flex items-center justify-center shrink-0 mt-4 md:mt-0 animate-pulse">
                  <FileText className="w-10 h-10" />
                </div>
              </div>

              {/* Dynamic form submit action zones templates */}
              <div className="pt-2 border-t border-slate-150">
                <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest font-mono mb-4">Create a new form template</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  
                  {/* Template: Bug Report */}
                  <div 
                    onClick={() => handleOpenFormDetails('bug')}
                    className="p-4 bg-white border border-slate-250 hover:border-blue-600 rounded-xl shadow-2xs hover:shadow-3xs cursor-pointer transition flex items-start space-x-3 group"
                  >
                    <span className="p-2 rounded-lg bg-rose-50 text-rose-600 mt-0.5 font-bold">🐛</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition">Bug report</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">Report a technical defeat or regression flaw</p>
                    </div>
                  </div>

                  {/* Template: Feature Request */}
                  <div 
                    onClick={() => handleOpenFormDetails('feature')}
                    className="p-4 bg-white border border-slate-250 hover:border-blue-600 rounded-xl shadow-2xs hover:shadow-3xs cursor-pointer transition flex items-start space-x-3 group"
                  >
                    <span className="p-2 rounded-lg bg-blue-50 text-blue-600 mt-0.5 font-bold">✨</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition">Feature request</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">Request functional improvements or capabilities</p>
                    </div>
                  </div>

                  {/* Template: Incident Report */}
                  <div 
                    onClick={() => alert('Submit Incident template action selected. Standard layout preloading active.')}
                    className="p-4 bg-white border border-slate-250 hover:border-blue-600 rounded-xl shadow-2xs hover:shadow-3xs cursor-pointer transition flex items-start space-x-3 group opacity-70"
                  >
                    <span className="p-2 rounded-lg bg-amber-50 text-amber-600 mt-0.5 font-bold">🚨</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Incident report</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">Raise server uptime or security alerts</p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Dynamic Overlay builder drawer */}
              {isFormBuilderOpen && (
                <div className="bg-white border-2 border-blue-500 rounded-xl p-5 shadow-xl animate-fade-in">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                    <span className="text-xs font-extrabold uppercase tracking-widest text-[#0052cc] font-mono">
                      Submitting Form: {selectedFormTemplate === 'bug' ? 'Bug report template' : 'Feature specification template'}
                    </span>
                    <button onClick={() => setIsFormBuilderOpen(false)} className="text-slate-400 hover:text-slate-700">✕</button>
                  </div>

                  <form onSubmit={handleFormTemplateSubmission} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Short summary title *</label>
                      <input 
                        type="text"
                        required
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        className="w-full text-xs p-2.5 border rounded focus:ring-1 focus:ring-blue-500"
                        placeholder="Define item briefly"
                      />
                    </div>

                    {selectedFormTemplate === 'bug' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-700 block text-rose-600">Steps to Reproduce</label>
                          <textarea 
                            value={formStepsToReproduce}
                            onChange={(e) => setFormStepsToReproduce(e.target.value)}
                            className="w-full text-xs p-2.5 border rounded h-20"
                            placeholder="1. Step 1..."
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-700 block text-emerald-600">Expected behavior</label>
                          <textarea 
                            value={formExpected}
                            onChange={(e) => setFormExpected(e.target.value)}
                            className="w-full text-xs p-2.5 border rounded h-20"
                            placeholder="Expected workflow output details"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 block">Feature Impact value</label>
                        <select
                          value={formFeatureImpact}
                          onChange={(e) => setFormFeatureImpact(e.target.value)}
                          className="w-full text-xs p-2.5 bg-white border rounded"
                        >
                          <option value="High value addition for agile engineers">High value addition for agile engineers</option>
                          <option value="Minor layout upgrade">Minor layout upgrade</option>
                          <option value="Security compliance requirements">Security compliance requirements</option>
                        </select>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 block">Description Details</label>
                      <textarea 
                        required
                        value={formDesc}
                        onChange={(e) => setFormDesc(e.target.value)}
                        className="w-full text-xs p-2.5 border rounded h-20"
                        placeholder="Explain instructions or context in full..."
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t mt-3">
                      <button 
                        type="button" 
                        onClick={() => setIsFormBuilderOpen(false)}
                        className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs rounded transition"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="px-4 py-1.5 bg-[#0052cc] hover:bg-[#0747a6] text-white font-bold text-xs rounded transition shadow-xs"
                      >
                        Save form & Create Ticket
                      </button>
                    </div>
                  </form>
                </div>
              )}

            </div>
          )}


          {/* ===================== TAB 7: DEVELOPMENT TAB ===================== */}
          {activeTab === 'development' && (
            <div className="space-y-6">
              
              {/* Screenshot 11 Metrics cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-sans select-none">
                
                {/* Metric 1 */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] uppercase font-bold tracking-wider font-mono">Work items</span>
                    <span className="text-[9.5px] uppercase font-bold text-blue-500 font-mono">Current week</span>
                  </div>
                  <div className="flex items-baseline space-x-1 mt-1.5">
                    <span className="text-3xl font-black text-slate-850">{devCommitsCount}</span>
                    <span className="text-xs text-slate-400 font-medium font-mono">Completed</span>
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] uppercase font-bold tracking-wider font-mono">Pull request cycle</span>
                    <span className="text-[9.5px] uppercase font-bold text-indigo-500 font-mono">PR tracker</span>
                  </div>
                  <div className="flex items-baseline space-x-1 mt-1.5">
                    <span className="text-3xl font-black text-slate-850">{devCommitsCount > 0 ? '4.8h' : '0'}</span>
                    <span className="text-xs text-slate-400 font-medium font-mono">Rolling 7-day</span>
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-3xs">
                  <div className="flex justify-between items-center text-slate-400">
                    <span className="text-[10px] uppercase font-bold tracking-wider font-mono">Deployment frequency</span>
                    <span className="text-[9.5px] uppercase font-bold text-emerald-600 font-mono">Velocity</span>
                  </div>
                  <div className="flex items-baseline space-x-1 mt-1.5">
                    <span className="text-3xl font-black text-slate-850">{devCommitsCount > 0 ? '14/wk' : '0'}</span>
                    <span className="text-xs text-slate-400 font-medium font-mono">Weekly average</span>
                  </div>
                </div>

              </div>

              {/* Console developer tool simulator triggers */}
              <div className="bg-slate-900 text-white rounded-xl overflow-hidden shadow-2xl border border-slate-800">
                <div className="p-4 bg-slate-950 border-b border-slate-850 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Terminal className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span className="text-xs font-mono font-bold text-slate-350">Agile Developer Commit CLI Shell Simulation</span>
                  </div>

                  <div className="flex space-x-2.5">
                    <button 
                      onClick={() => setShowDevTerminal(!showDevTerminal)}
                      className="text-[10px] font-bold text-slate-400 hover:text-white"
                    >
                      {showDevTerminal ? 'Collapse Shell' : 'Deploy View'}
                    </button>
                  </div>
                </div>

                {showDevTerminal && (
                  <div className="p-4 font-mono text-[11px] leading-relaxed max-h-[160px] overflow-y-auto max-w-full text-slate-300">
                    {terminalLogs.map((log, ind) => (
                      <p key={ind} className={log.startsWith('>') ? 'text-[#0052cc] font-bold' : log.startsWith('✔') ? 'text-emerald-400' : 'text-slate-300'}>
                        {log}
                      </p>
                    ))}
                  </div>
                )}

                <div className="p-3 bg-slate-950 border-t border-slate-850 flex justify-between items-center">
                  <span className="text-[10px] text-slate-500 font-mono font-medium">Link code commits to automatically deploy live test environments.</span>
                  <button 
                    onClick={handleTriggerSimulateCommit}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 font-bold font-mono text-xs text-white rounded transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>Simulate git commit</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

            </div>
          )}


        </div>


        {/* ===================== RIGHT SIDEBAR: QUICKSTART PERSISTENT GUIDE PANEL ===================== */}
        {!isQuickstartDismissed && activeTab !== 'development' && activeTab !== 'forms' && (
          <div className="w-80 border-l border-slate-200 bg-white shrink-0 hidden xl:flex flex-col justify-between animate-slide-in select-none">
            
            {/* Quickstart Header */}
            <div>
              <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4.5 h-4.5 text-blue-600 shrink-0 transform rotate-12" />
                  <h3 className="font-extrabold text-[#172b4d] text-sm tracking-tight">Quickstart Guide</h3>
                </div>
                <button 
                  onClick={() => setIsQuickstartDismissed(true)}
                  className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition"
                  title="Hide guide panel"
                >
                  ✕
                </button>
              </div>

              {/* Progress Tracking Meter */}
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center space-x-3.5">
                <span className="text-xs font-bold text-slate-550 font-mono">1/3 Steps</span>
                <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full w-1/3 transition-all"></div>
                </div>
              </div>

              {/* Custom Steps details collapsing widgets */}
              <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
                
                {/* Step 1: Sort and prioritize task list */}
                <div className="p-4">
                  <button 
                    onClick={() => setExpandedQuickstartStep(expandedQuickstartStep === 1 ? 0 : 1)}
                    className="w-full text-left font-bold text-xs text-slate-800 hover:text-blue-600 flex justify-between items-center"
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="h-4.5 w-4.5 text-[10px] bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold font-mono">1</span>
                      Sort and prioritize with ease
                    </span>
                    <span className="text-slate-400 shrink-0">{expandedQuickstartStep === 1 ? '▼' : '▲'}</span>
                  </button>

                  {expandedQuickstartStep === 1 && (
                    <div className="mt-3 space-y-2.5">
                      <div className="my-2 p-3.5 bg-indigo-50/40 rounded-lg border border-indigo-100/40 flex justify-between items-start">
                        <div className="space-y-1 pr-1.5 flex-1">
                          <div className="h-2 w-12 bg-blue-400/40 rounded"></div>
                          <div className="h-1.5 w-16 bg-slate-300 rounded"></div>
                          <div className="h-1.5 w-14 bg-slate-300 rounded"></div>
                        </div>
                        <span className="text-[17px]">📋</span>
                      </div>
                      <p className="text-[11.5px] text-slate-550 leading-relaxed">
                        Like a super-powered spreadsheet, the list helps you break down work efficiently, and sort by any field.
                      </p>
                      
                      <button 
                        onClick={() => setActiveTab('list')}
                        className="w-full text-center py-2 bg-[#0052cc] hover:bg-[#0747a6] text-white font-bold text-xs rounded transition shadow-3xs"
                      >
                        Guide me
                      </button>
                    </div>
                  )}
                </div>

                {/* Step 2: View progress at a glance */}
                <div className="p-4">
                  <button 
                    onClick={() => setExpandedQuickstartStep(expandedQuickstartStep === 2 ? 0 : 2)}
                    className="w-full text-left font-bold text-xs text-slate-850 hover:text-blue-600 flex justify-between items-center"
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="h-4.5 w-4.5 text-[10px] bg-slate-100 text-slate-600 rounded-full flex items-center justify-center font-bold font-mono">2</span>
                      View progress at a glance
                    </span>
                    <span className="text-slate-400 shrink-0">{expandedQuickstartStep === 2 ? '▼' : '▲'}</span>
                  </button>

                  {expandedQuickstartStep === 2 && (
                    <div className="mt-3 space-y-2">
                      <p className="text-[11.5px] text-slate-500 leading-normal">
                        Toggle space metrics summary blocks to understand total completed milestones inside active teams pipelines.
                      </p>
                      <button 
                        onClick={() => setActiveTab('summary')}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        Launch analytical graphs →
                      </button>
                    </div>
                  )}
                </div>

                {/* Step 3: Stay on top of deadlines */}
                <div className="p-4">
                  <button 
                    onClick={() => setExpandedQuickstartStep(expandedQuickstartStep === 3 ? 0 : 3)}
                    className="w-full text-left font-bold text-xs text-slate-850 hover:text-blue-600 flex justify-between items-center"
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="h-4.5 w-4.5 text-[10px] bg-slate-100 text-slate-600 rounded-full flex items-center justify-center font-bold font-mono">3</span>
                      Stay on top of deadlines
                    </span>
                    <span className="text-slate-400 shrink-0">{expandedQuickstartStep === 3 ? '▼' : '▲'}</span>
                  </button>

                  {expandedQuickstartStep === 3 && (
                    <div className="mt-3 space-y-2">
                      <p className="text-[11.5px] text-slate-500 leading-normal">
                        Utilize visual team calendar schedules and task Gantt timelines to stay fully aligned across parallel agile releases.
                      </p>
                      <button 
                        onClick={() => setActiveTab('timeline')}
                        className="text-xs font-bold text-blue-600 hover:underline hover:cursor-pointer"
                      >
                        Plan milestone timeline →
                      </button>
                    </div>
                  )}
                </div>

              </div>

            </div>

            {/* Quickstart Bottom toggle action panel */}
            <div className="p-4 border-t border-slate-150 bg-slate-50 flex items-center justify-center">
              <button 
                onClick={() => setIsQuickstartDismissed(true)}
                className="text-[11px] font-extrabold text-slate-450 hover:text-blue-600 hover:underline tracking-tight uppercase"
              >
                Dismiss Quickstart
              </button>
            </div>

          </div>
        )}

      </div>


      {/* ===================== MODAL 1: CREATE ITEM OVERLAY ===================== */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span>Create Workspace Issue Ticket</span>
              </h3>
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateIssueSubmit} className="p-5 overflow-y-auto space-y-4">
              
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-705 block">Issue Summary Title *</label>
                <input
                  type="text"
                  required
                  placeholder="Summarize the core engineering task..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-705 block">Detailed Specifications Description/Notes</label>
                <textarea
                  placeholder="Explain requirements, steps to reproduce, or dependencies..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded px-3 py-2 h-20 focus:outline-none focus:ring-1 focus:ring-blue-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-705 block">Issue Type *</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as IssueType)}
                    className="w-full text-xs bg-white border border-slate-200 rounded p-2"
                  >
                    <option value="story">Story (Functional)</option>
                    <option value="bug">Bug (Defect)</option>
                    <option value="task">Technical Task</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-705 block">Priority Range *</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as IssuePriority)}
                    className="w-full text-xs bg-white border border-slate-200 rounded p-2"
                  >
                    <option value="high">High priority</option>
                    <option value="medium">Medium priority</option>
                    <option value="low">Low base</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-705 block">Story Points Estimation *</label>
                  <input
                    type="number"
                    min={1}
                    max={13}
                    value={newPoints}
                    onChange={(e) => setNewPoints(Number(e.target.value))}
                    className="w-full text-xs border border-slate-200 rounded p-2"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-705 block">Assignee Owner *</label>
                  <select
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-250 rounded p-2"
                  >
                    {AUTHORS.map(author => (
                      <option key={author} value={author}>{author}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-150 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 rounded hover:bg-slate-200 text-xs font-semibold text-slate-600 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0052cc] hover:bg-[#0747a6] text-white rounded text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  Create work item
                </button>
              </div>

            </form>

          </div>
        </div>
      )}


      {/* ===================== MODAL 2: DETAIL CARD OVERVIEW & DISCUSSION ===================== */}
      {selectedIssue && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            
            {/* Header info bar */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between select-none">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold font-mono text-slate-500 bg-white border px-2 py-0.5 rounded leading-none">
                  {selectedIssue.key}
                </span>
                <span className="text-slate-350">|</span>
                <span className="text-xs text-slate-450 uppercase font-bold tracking-wider">{selectedIssue.type}</span>
              </div>

              <div className="flex items-center space-x-1">
                <button 
                  onClick={() => handleDeleteIssue(selectedIssue.id)}
                  className="p-1 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded text-[11px] transition inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash className="w-3 h-3" />
                  <span>Delete ticket</span>
                </button>
                <button 
                  onClick={() => setSelectedIssue(null)}
                  className="text-slate-400 hover:text-slate-655 font-bold h-6 w-6 rounded flex items-center justify-center hover:bg-slate-150"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Content body split columns */}
            <div className="p-5 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Left Column (2/3 size): Descriptions & Activity Discussion */}
              <div className="md:col-span-2 space-y-4">
                <div>
                  <h3 className="text-base font-black text-slate-900 leading-tight">
                    {selectedIssue.title}
                  </h3>
                  <span className="text-[10px] text-slate-400 font-medium font-mono mt-0.5 block">
                    Created: {new Date(selectedIssue.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="bg-slate-50 p-4 rounded-lg border border-slate-150 space-y-1">
                  <h4 className="text-[11px] font-bold text-slate-700">Detailed Description / Instructions</h4>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {selectedIssue.description || 'No detailed specifications recorded.'}
                  </p>
                </div>

                {/* Comment discussions stream */}
                <div className="pt-4 border-t border-slate-150 space-y-3.5">
                  <h4 className="text-xs font-black text-slate-805 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-slate-400" />
                    <span>Comments discussion thread ({selectedIssue.comments?.length || 0})</span>
                  </h4>

                  <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                    {selectedIssue.comments?.map(com => (
                      <div key={com.id} className="bg-slate-50 p-3 rounded-lg border border-slate-150 text-xs">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-slate-800">{com.author}</span>
                          <span className="text-[9.5px] text-slate-400 font-mono">
                            {new Date(com.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-600 leading-relaxed pt-0.5">{com.text}</p>
                      </div>
                    ))}

                    {(!selectedIssue.comments || selectedIssue.comments.length === 0) && (
                      <p className="text-[11px] text-slate-400 italic">No discuss comments written yet on this ticket.</p>
                    )}
                  </div>

                  {/* Add feedback text area */}
                  <div className="flex items-center gap-2 pt-1.5">
                    <input 
                      type="text"
                      placeholder="Comment your progression updates..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="flex-grow text-xs px-3 py-2 border rounded focus:outline-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddComment(selectedIssue.id);
                      }}
                    />
                    <button 
                      onClick={() => handleAddComment(selectedIssue.id)}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs rounded transition"
                    >
                      Comment
                    </button>
                  </div>
                </div>

              </div>

              {/* Right Column (1/3 size): Workflow Controls & Meta keys */}
              <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-200/50 h-fit space-y-4">
                
                <div className="space-y-1.5">
                  <span className="text-[10px] font-extrabold uppercase font-mono tracking-widest text-slate-400 block">Workflow Status</span>
                  
                  <div className="space-y-1">
                    {(['todo', 'inprogress', 'done'] as IssueStatus[]).map(statusTab => (
                      <button 
                        key={statusTab}
                        onClick={() => handleUpdateIssueStatus(selectedIssue.id, statusTab)}
                        className={`w-full text-left px-3 py-1.5 rounded font-bold text-xs border flex items-center justify-between transition ${
                          selectedIssue.status === statusTab 
                            ? 'bg-slate-900 border-slate-950 text-white' 
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <span className="capitalize">{statusTab === 'inprogress' ? 'In Progress' : statusTab}</span>
                        {selectedIssue.status === statusTab && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-150 pt-3 space-y-2.5 text-xs select-none">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-bold">Priority:</span>
                    <span className="font-mono uppercase font-bold text-slate-800 bg-white border px-2 py-0.5 rounded shadow-3xs">{selectedIssue.priority}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-bold">Story Score:</span>
                    <span className="font-mono font-black text-slate-800 bg-white border px-1.5 py-0.5 rounded shadow-3xs">{selectedIssue.storyPoints || 3} SP</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-bold">Owner:</span>
                    <span className="font-semibold text-slate-700 truncate max-w-28 text-right">{selectedIssue.assignedTo}</span>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};
