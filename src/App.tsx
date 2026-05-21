import { useState, useEffect } from 'react';
import { Project, ProjectTemplate, Issue, Sprint, WikiSpace, WikiPage, TrelloBoard, TrelloList, TrelloCard } from './types';
import { Sidebar } from './components/Sidebar';
import { WorkspaceWizard } from './components/WorkspaceWizard';
import { DashboardView } from './components/DashboardView';
import { JiraView } from './components/JiraView';
import { ConfluenceView } from './components/ConfluenceView';
import { TrelloView } from './components/TrelloView';
import { KanbanWelcomeOnboarding } from './components/KanbanWelcomeOnboarding';
import { getSampleScrumData, getSampleKanbanData, getSampleBusinessData } from './utils/sampleData';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Onboarding Project Wizard State
  const [currentProject, setCurrentProject] = useState<Project | null>(() => {
    const saved = localStorage.getItem('atlaflow_project');
    return saved ? JSON.parse(saved) : null;
  });

  // State elements
  const [issues, setIssues] = useState<Issue[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [spaces, setSpaces] = useState<WikiSpace[]>([]);
  const [pages, setPages] = useState<WikiPage[]>([]);
  const [boards, setBoards] = useState<TrelloBoard[]>([]);
  const [lists, setLists] = useState<TrelloList[]>([]);
  const [cards, setCards] = useState<TrelloCard[]>([]);

  // Navigation Setup
  const [activeView, setActiveView] = useState<'dashboard' | 'jira' | 'confluence' | 'trello'>('dashboard');
  const [jiraTab, setJiraTab] = useState<string>('summary');

  const handleDashboardNavigate = (view: 'dashboard' | 'jira' | 'confluence' | 'trello', tab?: string) => {
    setActiveView(view);
    if (view === 'jira' && tab) {
      setJiraTab(tab);
    }
  };

  // Determine if we should show the Kanban first-time welcome popup
  const [showKanbanWelcome, setShowKanbanWelcome] = useState<boolean>(false);

  useEffect(() => {
    if (currentProject && currentProject.template === 'kanban') {
      const isCompleted = localStorage.getItem(`kanban_onboarded_${currentProject.id}`);
      if (!isCompleted) {
        setShowKanbanWelcome(true);
      } else {
        setShowKanbanWelcome(false);
      }
    } else {
      setShowKanbanWelcome(false);
    }
  }, [currentProject]);

  // Load and cache states locally
  useEffect(() => {
    if (!currentProject) return;

    // Load data specific to the current project
    const projId = currentProject.id;
    const l_issues = localStorage.getItem(`issues_${projId}`);
    const l_sprints = localStorage.getItem(`sprints_${projId}`);
    const l_spaces = localStorage.getItem(`spaces_${projId}`);
    const l_pages = localStorage.getItem(`pages_${projId}`);
    const l_boards = localStorage.getItem(`boards_${projId}`);
    const l_lists = localStorage.getItem(`lists_${projId}`);
    const l_cards = localStorage.getItem(`cards_${projId}`);

    if (l_issues && l_sprints && l_spaces && l_pages && l_boards && l_lists && l_cards) {
      setIssues(JSON.parse(l_issues));
      setSprints(JSON.parse(l_sprints));
      setSpaces(JSON.parse(l_spaces));
      setPages(JSON.parse(l_pages));
      setBoards(JSON.parse(l_boards));
      setLists(JSON.parse(l_lists));
      setCards(JSON.parse(l_cards));
    } else {
      // Re-initialize with sample data triggers if missing
      initializeWorkspaceData(currentProject.template, currentProject.name, currentProject.key);
    }
  }, [currentProject]);

  // Persist edits inside localstorage automatically
  const updateAndSaveIssues = (newIssues: Issue[]) => {
    setIssues(newIssues);
    if (currentProject) localStorage.setItem(`issues_${currentProject.id}`, JSON.stringify(newIssues));
  };

  const updateAndSaveSprints = (newSprints: Sprint[]) => {
    setSprints(newSprints);
    if (currentProject) localStorage.setItem(`sprints_${currentProject.id}`, JSON.stringify(newSprints));
  };

  const updateAndSaveSpaces = (newSpaces: WikiSpace[]) => {
    setSpaces(newSpaces);
    if (currentProject) localStorage.setItem(`spaces_${currentProject.id}`, JSON.stringify(newSpaces));
  };

  const updateAndSavePages = (newPages: WikiPage[]) => {
    setPages(newPages);
    if (currentProject) localStorage.setItem(`pages_${currentProject.id}`, JSON.stringify(newPages));
  };

  const updateAndSaveBoards = (newBoards: TrelloBoard[]) => {
    setBoards(newBoards);
    if (currentProject) localStorage.setItem(`boards_${currentProject.id}`, JSON.stringify(newBoards));
  };

  const updateAndSaveLists = (newLists: TrelloList[]) => {
    setLists(newLists);
    if (currentProject) localStorage.setItem(`lists_${currentProject.id}`, JSON.stringify(newLists));
  };

  const updateAndSaveCards = (newCards: TrelloCard[]) => {
    setCards(newCards);
    if (currentProject) localStorage.setItem(`cards_${currentProject.id}`, JSON.stringify(newCards));
  };

  // Setup sample states based on User selections
  const initializeWorkspaceData = (template: ProjectTemplate, customName: string, customKey: string) => {
    let data;
    if (template === 'kanban') {
      data = getSampleKanbanData();
    } else if (template === 'scrum') {
      data = getSampleScrumData();
    } else {
      data = getSampleBusinessData();
    }

    // Apply custom project descriptions
    const project: Project = {
      id: `${template}-proj-${Date.now()}`,
      name: customName,
      key: customKey,
      template,
      description: data.project.description
    };

    // Commit state
    setCurrentProject(project);
    setIssues(data.issues);
    setSprints(data.sprints);
    setSpaces(data.spaces);
    setPages(data.pages);
    setBoards(data.boards);
    setLists(data.lists);
    setCards(data.cards);

    // Save project keys
    localStorage.setItem('atlaflow_project', JSON.stringify(project));
    localStorage.setItem(`issues_${project.id}`, JSON.stringify(data.issues));
    localStorage.setItem(`sprints_${project.id}`, JSON.stringify(data.sprints));
    localStorage.setItem(`spaces_${project.id}`, JSON.stringify(data.spaces));
    localStorage.setItem(`pages_${project.id}`, JSON.stringify(data.pages));
    localStorage.setItem(`boards_${project.id}`, JSON.stringify(data.boards));
    localStorage.setItem(`lists_${project.id}`, JSON.stringify(data.lists));
    localStorage.setItem(`cards_${project.id}`, JSON.stringify(data.cards));

    // Focus View
    setActiveView('jira');
  };

  // Re-onboard/Change Space trigger
  const handleOpenWizard = () => {
    setCurrentProject(null);
  };

  // Dashboard Fast Triggers mapping to Jira/Confluence/Trello actions
  const handleQuickAction = (actionType: 'create-issue' | 'create-wiki' | 'create-card') => {
    if (actionType === 'create-issue') {
      setActiveView('jira');
    } else if (actionType === 'create-wiki') {
      setActiveView('confluence');
    } else if (actionType === 'create-card') {
      setActiveView('trello');
    }
  };

  // Complete Kanban onboarding popup steps
  const handleCompleteKanbanOnboarding = (customName: string, customKey: string) => {
    if (!currentProject) return;
    const updatedProject: Project = {
      ...currentProject,
      name: customName,
      key: customKey
    };

    // Update keys in preloaded issues to match the custom key
    const updatedIssues = issues.map(issue => {
      const parts = issue.key.split('-');
      const num = parts[1] || '101';
      return {
        ...issue,
        key: `${customKey}-${num}`
      };
    });

    setCurrentProject(updatedProject);
    setIssues(updatedIssues);

    localStorage.setItem('atlaflow_project', JSON.stringify(updatedProject));
    localStorage.setItem(`issues_${updatedProject.id}`, JSON.stringify(updatedIssues));
    localStorage.setItem(`kanban_onboarded_${updatedProject.id}`, 'true');
    setShowKanbanWelcome(false);
  };

  return (
    <div className="flex bg-white text-slate-900 min-h-screen font-sans antialiased overflow-hidden">
      <AnimatePresence mode="wait">
        {!currentProject ? (
          /* Wizard select onboarding */
          <motion.div 
            key="wizard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full"
          >
            <WorkspaceWizard 
              onInitialize={initializeWorkspaceData} 
              showCancel={!!localStorage.getItem('atlaflow_project')}
              onCancel={() => {
                const prev = localStorage.getItem('atlaflow_project');
                if (prev) setCurrentProject(JSON.parse(prev));
              }}
            />
          </motion.div>
        ) : (
          /* Main Workspace Application container */
          <motion.div 
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex w-full h-screen overflow-hidden"
          >
            {/* Sidebar Left panel */}
            {activeView !== 'dashboard' && (
              <Sidebar 
                currentProject={currentProject} 
                activeView={activeView} 
                onViewChange={setActiveView}
                onOpenWizard={handleOpenWizard}
              />
            )}

            {/* Modular Views Content Area */}
            <main className="flex-1 flex flex-col h-full overflow-hidden">
              <AnimatePresence mode="wait">
                {activeView === 'dashboard' && (
                  <motion.div
                    key="dashboard-view"
                    initial={{ opacity: 0, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.15 }}
                    className="flex-1 flex flex-col h-full overflow-hidden"
                  >
                    <DashboardView 
                      currentProject={currentProject}
                      issues={issues}
                      sprints={sprints}
                      pages={pages}
                      cards={cards}
                      onNavigate={handleDashboardNavigate}
                      onQuickAction={handleQuickAction}
                      onUpdateIssues={updateAndSaveIssues}
                    />
                  </motion.div>
                )}

                {activeView === 'jira' && (
                  <motion.div
                    key="jira-view"
                    initial={{ opacity: 0, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.15 }}
                    className="flex-1 flex flex-col h-full overflow-hidden"
                  >
                    <JiraView 
                      currentProject={currentProject}
                      issues={issues}
                      sprints={sprints}
                      pages={pages}
                      onUpdateIssues={updateAndSaveIssues}
                      onUpdateSprints={updateAndSaveSprints}
                      onNavigateToWiki={() => setActiveView('confluence')}
                      initialTab={jiraTab}
                      onTabChange={setJiraTab}
                    />
                  </motion.div>
                )}

                {activeView === 'confluence' && (
                  <motion.div
                    key="confluence-view"
                    initial={{ opacity: 0, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.15 }}
                    className="flex-1 flex flex-col h-full overflow-hidden"
                  >
                    <ConfluenceView 
                      spaces={spaces}
                      pages={pages}
                      issues={issues}
                      onUpdateSpaces={updateAndSaveSpaces}
                      onUpdatePages={updateAndSavePages}
                      onUpdateIssues={updateAndSaveIssues}
                    />
                  </motion.div>
                )}

                {activeView === 'trello' && (
                  <motion.div
                    key="trello-view"
                    initial={{ opacity: 0, scale: 0.99 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.15 }}
                    className="flex-1 flex flex-col h-full overflow-hidden"
                  >
                    <TrelloView 
                      boards={boards}
                      lists={lists}
                      cards={cards}
                      onUpdateBoards={updateAndSaveBoards}
                      onUpdateLists={updateAndSaveLists}
                      onUpdateCards={updateAndSaveCards}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Kanban First-time Onboarding Welcome Wizard Pop and Floating Docs Popover */}
      {showKanbanWelcome && currentProject && (
        <KanbanWelcomeOnboarding 
          currentProject={currentProject}
          onComplete={handleCompleteKanbanOnboarding}
          onDismiss={() => setShowKanbanWelcome(false)}
        />
      )}
    </div>
  );
}
