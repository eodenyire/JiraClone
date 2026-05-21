import React, { useState, useMemo } from 'react';
import { WikiSpace, WikiPage, Comment, Issue } from '../types';
import { AUTHORS } from '../utils/sampleData';
import { 
  Folder, 
  FileText, 
  Plus, 
  BookOpen, 
  Trash2, 
  Edit3, 
  Check, 
  Eye, 
  HelpCircle,
  MessageSquare,
  Sparkles,
  Link,
  ChevronRight,
  Info
} from 'lucide-react';

interface ConfluenceViewProps {
  spaces: WikiSpace[];
  pages: WikiPage[];
  issues: Issue[];
  onUpdateSpaces: (newSpaces: WikiSpace[]) => void;
  onUpdatePages: (newPages: WikiPage[]) => void;
  onUpdateIssues: (newIssues: Issue[]) => void;
}

export const ConfluenceView: React.FC<ConfluenceViewProps> = ({
  spaces,
  pages,
  issues,
  onUpdateSpaces,
  onUpdatePages,
  onUpdateIssues,
}) => {
  // Navigation & Edit States
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(spaces[0]?.id || '');
  const [selectedPageId, setSelectedPageId] = useState<string>(
    pages.find(p => p.spaceId === (spaces[0]?.id || ''))?.id || ''
  );
  
  const [isEditing, setIsEditing] = useState(false);
  const [isCreateSpaceOpen, setIsCreateSpaceOpen] = useState(false);

  // Buffer fields for edits
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [linkedIssueKeys, setLinkedIssueKeys] = useState<string[]>([]);

  // New Space Form
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newSpaceIcon, setNewSpaceIcon] = useState('Folder');
  const [newSpaceDesc, setNewSpaceDesc] = useState('');

  // Comment Form
  const [docComment, setDocComment] = useState('');

  // Select active space page collection
  const spacePages = useMemo(() => {
    return pages.filter(p => p.spaceId === selectedSpaceId);
  }, [pages, selectedSpaceId]);

  const activePage = useMemo(() => {
    return pages.find(p => p.id === selectedPageId) || spacePages[0];
  }, [pages, selectedPageId, spacePages]);

  // Sync edit buffers when active page changes
  const handleStartEdit = () => {
    if (!activePage) return;
    setEditTitle(activePage.title);
    setEditContent(activePage.content);
    setLinkedIssueKeys(activePage.linkedIssues || []);
    setIsEditing(true);
  };

  const handleSavePage = () => {
    if (!editTitle.trim()) return;

    const updated = pages.map(p => {
      if (p.id === activePage.id) {
        return {
          ...p,
          title: editTitle.trim(),
          content: editContent,
          lastModified: new Date().toISOString(),
          linkedIssues: linkedIssueKeys
        };
      }
      return p;
    });

    onUpdatePages(updated);
    setIsEditing(false);

    // Relational triggering: update the issues to record their link to this wiki page!
    if (linkedIssueKeys.length > 0) {
      const updatedIssues = issues.map(issue => {
        if (linkedIssueKeys.includes(issue.key)) {
          const currentLinks = issue.linkedWikiPages || [];
          if (!currentLinks.includes(activePage.id)) {
            return {
              ...issue,
              linkedWikiPages: [...currentLinks, activePage.id]
            };
          }
        }
        return issue;
      });
      onUpdateIssues(updatedIssues);
    }
  };

  const handleCreatePageInSpace = () => {
    const newPageId = `page-${Date.now()}`;
    const newPage: WikiPage = {
      id: newPageId,
      spaceId: selectedSpaceId,
      parentId: null,
      title: 'Untitled Document Spec',
      content: `# New Specification Document\n\nEnter text specifications and design guides here.\n\n## Summary Requirements:\n- [ ] Task checkbox item 1\n- [ ] Task checkbox item 2`,
      lastModified: new Date().toISOString(),
      author: AUTHORS[0],
      comments: []
    };

    onUpdatePages([...pages, newPage]);
    setSelectedPageId(newPageId);
    
    // Auto-commence edit mode
    setEditTitle(newPage.title);
    setEditContent(newPage.content);
    setLinkedIssueKeys([]);
    setIsEditing(true);
  };

  const handleDeletePage = (pageId: string) => {
    if (confirm('Are you sure you want to delete this page spec from this wiki space?')) {
      const remaining = pages.filter(p => p.id !== pageId);
      onUpdatePages(remaining);
      // Select another page
      const sibling = remaining.find(p => p.spaceId === selectedSpaceId);
      setSelectedPageId(sibling ? sibling.id : '');
    }
  };

  const handleCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpaceName.trim()) return;

    const newSpace: WikiSpace = {
      id: `space-${Date.now()}`,
      name: newSpaceName.trim(),
      icon: newSpaceIcon,
      description: newSpaceDesc.trim() || 'A structured space database folder.'
    };

    onUpdateSpaces([...spaces, newSpace]);
    setSelectedSpaceId(newSpace.id);
    setIsCreateSpaceOpen(false);

    setNewSpaceName('');
    setNewSpaceDesc('');
  };

  const handleAddDocComment = () => {
    if (!docComment.trim() || !activePage) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      author: AUTHORS[0],
      text: docComment.trim(),
      createdAt: new Date().toISOString()
    };

    const updated = pages.map(p => {
      if (p.id === activePage.id) {
        return {
          ...p,
          comments: [...(p.comments || []), newComment]
        };
      }
      return p;
    });

    onUpdatePages(updated);
    setDocComment('');
  };

  // Editing Toolbar Quick Injection Handler
  const insertMarkdown = (syntaxBefore: string, syntaxAfter = '') => {
    const textarea = document.getElementById('wiki-edit-area') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;

    const selectedText = text.substring(start, end);
    const replacement = syntaxBefore + (selectedText || 'Text') + syntaxAfter;

    const nextVal = text.substring(0, start) + replacement + text.substring(end);
    setEditContent(nextVal);

    // Focus and select back
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + syntaxBefore.length, start + syntaxBefore.length + (selectedText || 'Text').length);
    }, 50);
  };

  // Static/Simple Custom Markdown-HTML Parser to render beautiful articles elegantly
  const renderMarkdown = (mdText: string) => {
    if (!mdText) return <p className="text-slate-400 italic">This page is currently empty.</p>;

    const lines = mdText.split('\n');
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith('# ')) {
        return <h1 key={idx} className="text-2xl font-extrabold text-slate-900 border-b border-slate-100 pb-2.5 mt-6 mb-3 tracking-tight font-sans">{line.slice(2)}</h1>;
      }
      if (line.startsWith('## ')) {
        return <h2 key={idx} className="text-lg font-bold text-slate-800 mt-5 mb-2.5 tracking-tight font-sans">{line.slice(3)}</h2>;
      }
      if (line.startsWith('### ')) {
        return <h3 key={idx} className="text-sm font-bold text-slate-700 mt-4 mb-2 font-sans">{line.slice(4)}</h3>;
      }

      // Checklists
      if (line.startsWith('- [ ] ') || line.startsWith('- [x] ')) {
        const checked = line.startsWith('- [x] ');
        return (
          <div key={idx} className="flex items-center gap-2 py-0.5 ml-2 font-sans selection:bg-indigo-100">
            <input 
              type="checkbox" 
              checked={checked} 
              readOnly
              className="rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 h-3.5 w-3.5"
            />
            <span className={`text-xs ${checked ? 'line-through text-slate-400' : 'text-slate-600'}`}>
              {line.slice(6)}
            </span>
          </div>
        );
      }

      // Bullets
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return <li key={idx} className="text-xs text-slate-600 ml-4 pl-1 list-disc py-0.5 font-sans">{line.slice(2)}</li>;
      }

      // Code blocks
      if (line.startsWith('```')) {
        return null; // Skip wrapper ticks in basic parser
      }

      // Parsing links inside lines e.g., Jira key brackets like [VEL-101]
      // Replace with pretty tag pill
      let parsedNode: React.ReactNode = line;
      // Resolve ticket regex brackets
      const issueRegex = /\[([A-Z]+-\d+)\]/g;
      const match = issueRegex.exec(line);
      if (match) {
        const ticketKey = match[1];
        const before = line.substring(0, match.index);
        const after = line.substring(match.index + match[0].length);
        parsedNode = (
          <span key={idx} className="text-xs text-slate-600 leading-normal">
            {before}
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 mx-1 rounded bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono text-[10.5px] font-bold uppercase select-none">
              {ticketKey}
            </span>
            {after}
          </span>
        );
      }

      if (line.trim() === '') return <div key={idx} className="h-2"></div>;

      return <p key={idx} className="text-[12.5px] text-slate-600 leading-relaxed font-sans">{parsedNode}</p>;
    });
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50/50 flex h-screen font-sans select-none md:flex-row flex-col">
      
      {/* LEFT MODULE ELEMENT: Spaces Folders & Documents List */}
      <aside className="w-full md:w-68 border-r border-slate-100 bg-white flex flex-col shrink-0 md:h-full pb-6">
        
        {/* Module Header & Create trigger */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-emerald-500" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Wiki Spaces</span>
          </div>

          <button
            onClick={() => setIsCreateSpaceOpen(true)}
            className="p-1 hover:bg-slate-100 text-slate-500 rounded border border-slate-100 flex items-center gap-0.5 text-[10px] font-semibold transition"
            title="Create Space Folder"
          >
            <Plus className="h-3 w-3 text-indigo-600" />
            <span>Space</span>
          </button>
        </div>

        {/* Space Folder Buttons */}
        <div className="p-3 border-b border-slate-100 space-y-1">
          {spaces.map(space => (
            <button
              key={space.id}
              onClick={() => {
                setSelectedSpaceId(space.id);
                // Switch default document view to first item in newly clicked space
                const pagesInSpace = pages.filter(p => p.spaceId === space.id);
                setSelectedPageId(pagesInSpace[0]?.id || '');
              }}
              className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between border select-none transition ${
                selectedSpaceId === space.id
                  ? 'bg-slate-900 border-slate-950 text-white'
                  : 'bg-white text-slate-600 border-slate-200/50 hover:bg-slate-50/50'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Folder className={`h-3.5 w-3.5 shrink-0 ${selectedSpaceId === space.id ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span className="truncate">{space.name}</span>
              </div>
              <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>

        {/* Page spec list within active Space selection */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 select-none">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#94a3b8] font-mono">Pages List</span>
            <button
              onClick={handleCreatePageInSpace}
              className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-0.5 transition"
            >
              <Plus className="h-3 w-3" />
              <span>Add Page</span>
            </button>
          </div>

          <div className="space-y-1">
            {spacePages.map(page => (
              <button
                key={page.id}
                onClick={() => {
                  setSelectedPageId(page.id);
                  setIsEditing(false); // Stop edits during switches
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-2 select-none transition ${
                  selectedPageId === page.id
                    ? 'bg-indigo-50 border border-indigo-100 text-indigo-900 font-bold'
                    : 'text-slate-500 hover:bg-slate-50 border border-transparent'
                }`}
              >
                <FileText className={`h-3.5 w-3.5 shrink-0 ${selectedPageId === page.id ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span className="truncate flex-1">{page.title}</span>
              </button>
            ))}

            {spacePages.length === 0 && (
              <div className="py-6 text-center text-slate-400 text-xs italic">
                No articles yet. Click 'Add Page' to create index.
              </div>
            )}
          </div>
        </div>

      </aside>

      {/* RIGHT MODULE CONTAINER: Article view / Editor */}
      <main className="flex-1 bg-white flex flex-col h-full overflow-hidden border-t md:border-t-0 border-slate-100">
        {activePage ? (
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            
            {/* Action Sub-nav bar */}
            <div className="bg-slate-50 px-6 py-3 border-b border-slate-100 flex items-center justify-between shrink-0 select-none">
              <span className="text-[11px] font-bold font-mono text-slate-400 uppercase">
                Last modified: {new Date(activePage.lastModified).toLocaleDateString()} by {activePage.author}
              </span>

              <div className="flex items-center gap-2">
                {!isEditing ? (
                  <>
                    <button
                      onClick={handleStartEdit}
                      className="px-3 py-1.5 bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold rounded-lg transition inline-flex items-center gap-1.5 shadow-2xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit Spec</span>
                    </button>
                    <button
                      onClick={() => handleDeletePage(activePage.id)}
                      className="p-1.5 hover:bg-rose-50 border border-rose-100 rounded text-rose-600 transition"
                      title="Purge Document"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg hover:bg-slate-100 transition"
                    >
                      Discard
                    </button>
                    <button
                      onClick={handleSavePage}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition inline-flex items-center gap-1 shadow-2xs"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Save Spec</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Content view core */}
            {!isEditing ? (
              <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 select-text">
                {/* Title and Metadata */}
                <div>
                  <h1 className="text-3xl font-extrabold text-slate-950 tracking-tight mb-2">
                    {activePage.title}
                  </h1>
                  <span className="text-xs font-mono text-slate-400">
                    SPACE ID: {selectedSpaceId} • AUTHOR REFERENCE: {activePage.author}
                  </span>
                </div>

                {/* Rendered output */}
                <div className="prose prose-slate max-w-none space-y-3.5">
                  {renderMarkdown(activePage.content)}
                </div>

                {/* Comments Thread */}
                <div className="pt-8 border-t border-slate-100 space-y-5">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-450 font-mono flex items-center gap-1.5 select-none">
                    <MessageSquare className="h-4.5 w-4.5 text-slate-400" />
                    <span>Confluence Comments ({activePage.comments?.length || 0})</span>
                  </h3>

                  <div className="space-y-3">
                    {activePage.comments?.map(comment => (
                      <div key={comment.id} className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs text-slate-600 space-y-1">
                        <div className="flex justify-between items-center select-none">
                          <span className="font-bold text-slate-800">{comment.author}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="leading-relaxed">{comment.text}</p>
                      </div>
                    ))}

                    {(!activePage.comments || activePage.comments.length === 0) && (
                      <div className="text-[11.5px] italic text-slate-400 select-none">
                        No team comments written on this page. Add thoughts below.
                      </div>
                    )}
                  </div>

                  {/* Comment Input */}
                  <div className="flex gap-2.5 pt-2 max-w-xl select-none">
                    <input
                      type="text"
                      placeholder="Discuss spec designs or tag requirements..."
                      value={docComment}
                      onChange={(e) => setDocComment(e.target.value)}
                      className="flex-1 text-xs border border-slate-200 rounded-lg px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddDocComment();
                      }}
                    />
                    <button
                      onClick={handleAddDocComment}
                      className="px-4 py-2 bg-slate-950 hover:bg-slate-850 text-white text-xs font-bold rounded-lg transition"
                    >
                      Comment
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              /* EDITOR VIEW MODULE: Sidebar text inputs & tools injection */
              <div className="flex-1 flex flex-col h-full overflow-hidden select-none">
                
                {/* Formatting Toolbar */}
                <div className="bg-slate-100 p-2 border-b border-slate-200 flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => insertMarkdown('# ', '\n')}
                    className="p-1 px-2.5 hover:bg-white text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200/50 rounded transition"
                    title="Heading 1"
                  >
                    H1
                  </button>
                  <button
                    onClick={() => insertMarkdown('## ', '\n')}
                    className="p-1 px-2.5 hover:bg-white text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200/50 rounded transition"
                    title="Heading 2"
                  >
                    H2
                  </button>
                  <button
                    onClick={() => insertMarkdown('**', '**')}
                    className="p-1 px-2.5 hover:bg-white text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200/50 rounded font-bold transition"
                    title="Bold text"
                  >
                    B
                  </button>
                  <button
                    onClick={() => insertMarkdown('- [ ] ', '\n')}
                    className="p-1 px-2 hover:bg-white text-[11px] font-bold text-slate-700 bg-slate-50 border border-slate-200/50 rounded transition"
                    title="Checklist task"
                  >
                    ☑ List
                  </button>
                  <button
                    onClick={() => insertMarkdown('```\n', '\n```')}
                    className="p-1 px-2 hover:bg-white text-[11px] font-mono font-bold text-slate-700 bg-slate-50 border border-slate-200/50 rounded transition"
                    title="Code container block"
                  >
                    Code
                  </button>

                  <div className="h-4 w-px bg-slate-300 mx-1"></div>

                  {/* QUICK INJECT: Jira issue hotkey mapper! */}
                  <div className="flex items-center gap-1">
                    <span className="text-[9.5px] font-extrabold uppercase tracking-wide text-slate-400 font-mono">Reference Ticket:</span>
                    <select
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val) {
                          insertMarkdown(`[${val}] `, '');
                          if (!linkedIssueKeys.includes(val)) {
                            setLinkedIssueKeys([...linkedIssueKeys, val]);
                          }
                          e.target.value = '';
                        }
                      }}
                      className="text-[10px] bg-white border border-slate-200 rounded px-1.5 py-0.5 focus:outline-none"
                    >
                      <option value="">Insert Jira issue Link...</option>
                      {issues.map(issue => (
                        <option key={issue.id} value={issue.key}>{issue.key}: {issue.title.substring(0, 20)}...</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Split Editing Panes */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100 overflow-hidden">
                  
                  {/* Left Pane: Teletype inputs (Textarea) */}
                  <div className="flex flex-col p-4 space-y-2 h-full overflow-hidden shrink-0">
                    <div className="flex flex-col space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Document Index title</label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full text-base font-bold border border-slate-200/85 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        placeholder="Project Outline, SLA guidelines, technical setups..."
                      />
                    </div>

                    <div className="flex-1 flex flex-col space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Markdown Content Area</label>
                      <textarea
                        id="wiki-edit-area"
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="flex-1 w-full text-xs font-mono border border-slate-200/85 rounded-lg p-3 bg-slate-50/20 focus:outline-none focus:ring-1 focus:ring-indigo-505 resize-none leading-relaxed overflow-y-auto"
                        placeholder="# Write document outlines using standard Markdown syntax..."
                      ></textarea>
                    </div>
                  </div>

                  {/* Right Pane: Live rendered output mockup */}
                  <div className="p-4 overflow-y-auto h-full space-y-4 select-text">
                    <div className="border-b border-indigo-50 pb-2 flex items-center justify-between">
                      <span className="text-[10.5px] font-extrabold uppercase tracking-widest text-[#6366f1] font-mono flex items-center gap-1">
                        <Sparkles className="h-3 w-3 text-indigo-500" />
                        <span>Live Preview Parser</span>
                      </span>
                    </div>

                    <div className="prose prose-slate max-w-none space-y-3 pt-2">
                      <h1 className="text-xl font-extrabold text-slate-900 leading-tight">{editTitle || 'Untitled Document Spec'}</h1>
                      {renderMarkdown(editContent)}
                    </div>
                  </div>

                </div>

                <div className="bg-slate-50 border-t border-slate-100 px-4 py-2 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="leading-none">Pro Tip: Inject live ticket keys in brackets e.g., '[VEL-101]' to link pages dynamic details.</span>
                  <div className="flex items-center gap-1.5 font-mono">
                    <span className="font-bold text-slate-600">Total Lines: {editContent.split('\n').length}</span>
                  </div>
                </div>

              </div>
            )}

          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
            <Folder className="h-10 w-10 text-slate-300 mb-3" />
            <p className="text-xs">No pages in this Space yet. Create a page spec on the left panel to begin.</p>
          </div>
        )}
      </main>

      {/* MODAL 3: INJECT CREATE SPACE OVERLAY */}
      {isCreateSpaceOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col">
            
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between select-none">
              <h3 className="font-bold text-xs uppercase text-slate-400 font-mono tracking-widest flex items-center gap-1">
                <BookOpen className="h-4 w-4 text-emerald-500" />
                <span>Create Confluence Wiki Space</span>
              </h3>
              <button 
                onClick={() => setIsCreateSpaceOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold hover:bg-slate-150 h-5 w-5 rounded-full flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSpace} className="p-5 space-y-4">
              
              <div className="space-y-1 select-none">
                <label className="text-xs font-bold text-slate-700 block" htmlFor="space-nm">Wiki Space Name</label>
                <input
                  id="space-nm"
                  type="text"
                  required
                  placeholder="E.g., Engineering Standards, Design Guidelines..."
                  value={newSpaceName}
                  onChange={(e) => setNewSpaceName(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="space-y-1 select-none">
                <label className="text-xs font-bold text-slate-700 block" htmlFor="space-dsc">Summary Description</label>
                <input
                  id="space-dsc"
                  type="text"
                  placeholder="E.g., Shared standards for developers, SLA benchmarks..."
                  value={newSpaceDesc}
                  onChange={(e) => setNewSpaceDesc(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="space-y-1 select-none">
                <label className="text-xs font-bold text-slate-700 block">Folder Representative Icon</label>
                <select
                  value={newSpaceIcon}
                  onChange={(e) => setNewSpaceIcon(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/10"
                >
                  <option value="Folder">📂 Library Folder</option>
                  <option value="Shield">🛡️ Security Governance</option>
                  <option value="Rocket">🚀 Brand Launch</option>
                  <option value="Cpu">💻 Code Standards</option>
                  <option value="Compass">🧭 Navigation specs</option>
                </select>
              </div>

              <p className="text-[10px] text-slate-400 leading-normal select-none flex items-start gap-1">
                <Info className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>Creating a space generates a modular file container. Add articles immediately using the document menu tools.</span>
              </p>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 select-none">
                <button
                  type="button"
                  onClick={() => setIsCreateSpaceOpen(false)}
                  className="px-4 py-2 bg-slate-100 rounded-lg hover:bg-slate-200 text-xs font-semibold text-slate-600 transition"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition shadow-xs"
                >
                  Create Space
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
