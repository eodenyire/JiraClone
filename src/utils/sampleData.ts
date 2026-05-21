import { Project, Issue, Sprint, Epic, WikiSpace, WikiPage, TrelloBoard, TrelloList, TrelloCard } from '../types';

export const EPICS: Epic[] = [
  { id: 'epic-1', name: 'User Authentication Flow', color: 'bg-indigo-500 text-white' },
  { id: 'epic-2', name: 'Agile Custom Boards', color: 'bg-emerald-500 text-white' },
  { id: 'epic-3', name: 'Smart Markdown Editor', color: 'bg-rose-500 text-white' },
  { id: 'epic-4', name: 'Business Onboarding Campaign', color: 'bg-amber-500 text-white' },
];

export const AUTHORS = [
  'Emma Denyire',
  'Alex Rivera',
  'Sarah Chen',
  'Johnathan Doe'
];

export function getSampleScrumData(): {
  project: Project;
  issues: Issue[];
  sprints: Sprint[];
  spaces: WikiSpace[];
  pages: WikiPage[];
  boards: TrelloBoard[];
  lists: TrelloList[];
  cards: TrelloCard[];
} {
  const project: Project = {
    id: 'scrum-proj',
    name: 'Velocity Engineering Space',
    key: 'VEL',
    template: 'scrum',
    description: 'High performance engineering team building next-generation modular workspace widgets.',
  };

  const sprints: Sprint[] = [
    {
      id: 'sprint-1',
      name: 'Sprint 1 - Foundations & Core Engine',
      status: 'active',
      startDate: '2026-05-15',
      endDate: '2026-05-29',
      goal: 'Deliver initial rich text parsing engine and interactive drag-and-drop workspace lanes.',
    },
    {
      id: 'sprint-2',
      name: 'Sprint 2 - Unified Collaboration Sync',
      status: 'planned',
      startDate: '2026-06-01',
      endDate: '2026-06-15',
      goal: 'Integrate real-time status triggers, live markdown preview, and issue-to-page referencing.',
    }
  ];

  const issues: Issue[] = [
    {
      id: 'vel-1',
      key: 'VEL-101',
      title: 'Design database schema for synchronized documents and sprint tasks',
      description: 'Define relational models for pages with comments and stories with custom subtask lists. Needs to support dynamic updates on local state.',
      status: 'inprogress',
      type: 'task',
      priority: 'high',
      epicId: 'epic-1',
      sprintId: 'sprint-1',
      storyPoints: 5,
      assignedTo: 'Alex Rivera',
      createdAt: '2026-05-16T10:00:00Z',
      comments: [
        { id: 'c1', author: 'Emma Denyire', text: 'Let’s make sure local storage syncing supports atomic page updates.', createdAt: '2026-05-16T14:30:00Z' }
      ],
      linkedWikiPages: ['page-1']
    },
    {
      id: 'vel-2',
      key: 'VEL-102',
      title: 'Develop drag-and-drop mechanism for Sprint Board columns',
      description: 'Implement responsive transitions and visual state cues when sliding tasks. Must preserve card order inside each lane.',
      status: 'todo',
      type: 'story',
      priority: 'high',
      epicId: 'epic-2',
      sprintId: 'sprint-1',
      storyPoints: 8,
      assignedTo: 'Emma Denyire',
      createdAt: '2026-05-17T09:12:00Z',
      comments: []
    },
    {
      id: 'vel-3',
      key: 'VEL-103',
      title: 'Fix state caching bug in documentation sidebar triggers',
      description: 'The sidebar sometimes loads stale parent-child structures when context swaps. Ensure immediate React-state trigger.',
      status: 'done',
      type: 'bug',
      priority: 'medium',
      epicId: null,
      sprintId: 'sprint-1',
      storyPoints: 2,
      assignedTo: 'Sarah Chen',
      createdAt: '2026-05-15T08:00:00Z',
      comments: [
        { id: 'c2', author: 'Alex Rivera', text: 'Great work catching this, the transition is now buttery smooth.', createdAt: '2026-05-15T16:00:00Z' }
      ]
    },
    {
      id: 'vel-4',
      key: 'VEL-104',
      title: 'Create Rich Text Markdown Editor with live parsing',
      description: 'Develop a beautiful editor pane featuring markdown headers, custom code blocks, checklists, and side-by-side split layout.',
      status: 'todo',
      type: 'story',
      priority: 'high',
      epicId: 'epic-3',
      sprintId: 'sprint-1',
      storyPoints: 5,
      assignedTo: 'Johnathan Doe',
      createdAt: '2026-05-18T11:00:00Z',
      comments: [],
      linkedWikiPages: ['page-2']
    },
    {
      id: 'vel-5',
      key: 'VEL-105',
      title: 'Refactor OAuth token renewal flow on network state switch',
      description: 'Gracefully transition access states when refreshing network keys or toggling offline sandbox rules.',
      status: 'review',
      type: 'bug',
      priority: 'high',
      epicId: 'epic-1',
      sprintId: 'sprint-1',
      storyPoints: 3,
      assignedTo: 'Emma Denyire',
      createdAt: '2026-05-19T14:10:00Z',
      comments: []
    },
    // Backlog issues
    {
      id: 'vel-6',
      key: 'VEL-201',
      title: 'Add inline tag filters to document search panel',
      description: 'Allow engineers to query docs based on Jira issue statuses and epic tags immediately from the wiki search input.',
      status: 'todo',
      type: 'task',
      priority: 'medium',
      epicId: 'epic-3',
      sprintId: null, // Backlog
      storyPoints: 3,
      assignedTo: 'Sarah Chen',
      createdAt: '2026-05-20T10:00:00Z',
      comments: []
    },
    {
      id: 'vel-7',
      key: 'VEL-202',
      title: 'Conduct security audit on browser sandbox local data',
      description: 'Confirm encrypted localStorage triggers operate reliably without storing plain-text high-priority session tokens.',
      status: 'todo',
      type: 'task',
      priority: 'low',
      epicId: null,
      sprintId: null, // Backlog
      storyPoints: 1,
      assignedTo: 'Alex Rivera',
      createdAt: '2026-05-21T09:30:00Z',
      comments: []
    }
  ];

  const spaces: WikiSpace[] = [
    {
      id: 'space-eng',
      name: 'Engineering Hub',
      icon: 'Cpu',
      description: 'Technical standards, service designs, database blueprints, and deployment metrics.'
    },
    {
      id: 'space-prod',
      name: 'Product & Design',
      icon: 'Compass',
      description: 'Core product specs, roadmap timelines, user journeys, and feature definitions.'
    }
  ];

  const pages: WikiPage[] = [
    {
      id: 'page-1',
      spaceId: 'space-eng',
      parentId: null,
      title: 'Technical Blueprint: Local Data Architecture',
      content: `# Tech Stack Core Blueprints\n\nThis document outlines our state machine and client-side persistence mechanisms.\n\n## 1. Storage Layout\nWe store all projects, backlog tasks, sprints, wiki documentation, and Trello boards inside highly resilient \`localStorage\` keys. This allows near-zero latency and instant updates during developer iterations.\n\n## 2. Redundancy & Backups\nIn standard environments, state commits trigger synchronous sync operations. We preserve structural integrity with relational triggers:\n* **Deleting a Sprint** moves all assigned issues back to the backlog (\`sprintId = null\`).\n* **Deleting a Wiki Space** cascades deletion to child pages.\n\n## 3. Dynamic Indexing\nLinked issues automatically parse from wiki text using brackets (e.g., \`[VEL-101]\`).`,
      lastModified: '2026-05-18T16:20:00Z',
      author: 'Alex Rivera',
      comments: [
        { id: 'c_doc_1', author: 'Emma Denyire', text: 'This design matches our modular components layout. Very clean approach.', createdAt: '2026-05-19T10:00:00Z' }
      ],
      linkedIssues: ['VEL-101']
    },
    {
      id: 'page-2',
      spaceId: 'space-prod',
      parentId: null,
      title: 'Modular Editor Specification v2',
      content: `# Product Specification: Editor Interface\n\nOur collaborative documentation module requires fully functional Markdown rendering.\n\n## Core Feature Sets\n- **Live Editor Pane**: Left-side editable textarea with custom toolbar actions.\n- **Rendered Output Engine**: Right-side interactive Markdown view.\n- **Jira Mapping**: Easily link document bodies to ticket IDs e.g., \`[VEL-104]\` using hotkey buttons.\n\n## Future Enhancements\n- Rich tables support\n- Direct image insertion canvas`,
      lastModified: '2026-05-20T11:45:00Z',
      author: 'Sarah Chen',
      comments: [],
      linkedIssues: ['VEL-104']
    }
  ];

  const boards: TrelloBoard[] = [
    { id: 'board-1', name: 'UI Spark Design Board', themeColor: 'indigo' },
    { id: 'board-2', name: 'Deployment Checklist', themeColor: 'purple' }
  ];

  const lists: TrelloList[] = [
    { id: 'list-1', boardId: 'board-1', name: 'Aesthetic Ideas', order: 1 },
    { id: 'list-2', boardId: 'board-1', name: 'Refining Polish', order: 2 },
    { id: 'list-3', boardId: 'board-1', name: 'Finished Canvas', order: 3 },
    // Board 2 lists
    { id: 'list-4', boardId: 'board-2', name: 'Pre-flight Items', order: 1 },
    { id: 'list-5', boardId: 'board-2', name: 'Production Ship', order: 2 }
  ];

  const cards: TrelloCard[] = [
    {
      id: 'card-1',
      listId: 'list-1',
      title: 'Neon Brutalism Accents',
      description: 'Add optional neon slate borders around highly interactive card layouts representing critical sprint elements.',
      tags: [
        { text: 'Visual', color: 'bg-emerald-100 text-emerald-800' },
        { text: 'Urgent', color: 'bg-rose-100 text-rose-800' }
      ],
      checklist: [
        { id: 'chk-1', text: 'Define high-contrast tailwind gradients', completed: true },
        { id: 'chk-2', text: 'Create motion micro-animations', completed: false }
      ],
      dueDate: '2026-05-25',
      members: ['Emma Denyire', 'Sarah Chen']
    },
    {
      id: 'card-2',
      listId: 'list-1',
      title: 'Compact Density Options',
      description: 'Design optional toolbar buttons to compact standard margin densities to view 30+ backlog items on standard laptop screens.',
      tags: [{ text: 'UX', color: 'bg-blue-100 text-blue-800' }],
      checklist: [],
      dueDate: null,
      members: ['Alex Rivera']
    },
    {
      id: 'card-3',
      listId: 'list-3',
      title: 'Color-coded High Contrast Tags',
      description: 'Tested custom color arrays to ensure 100% legibility in standard and dark mode frames.',
      tags: [{ text: 'A11y Verified', color: 'bg-gray-100 text-gray-800' }],
      checklist: [
        { id: 'chk-3', text: 'Verify color scores with lighthouse specs', completed: true }
      ],
      dueDate: '2026-05-18',
      members: ['Sarah Chen']
    },
    // Board 2 Cards
    {
      id: 'card-4',
      listId: 'list-4',
      title: 'Verify package bundles size',
      description: 'Ensure bundle outputs remain under performance envelopes for snappy rendering.',
      tags: [{ text: 'Performance', color: 'bg-indigo-100 text-indigo-800' }],
      checklist: [],
      dueDate: '2026-05-24',
      members: ['Johnathan Doe']
    }
  ];

  return { project, issues, sprints, spaces, pages, boards, lists, cards };
}

export function getSampleKanbanData(): {
  project: Project;
  issues: Issue[];
  sprints: Sprint[];
  spaces: WikiSpace[];
  pages: WikiPage[];
  boards: TrelloBoard[];
  lists: TrelloList[];
  cards: TrelloCard[];
} {
  const project: Project = {
    id: 'kanban-proj',
    name: 'Rapid Pipeline Delivery',
    key: 'RAP',
    template: 'kanban',
    description: 'Continuous delivery stream focusing on real-time widgets, immediate customer deployments and quick pipelines.',
  };

  const issues: Issue[] = [
    {
      id: 'rap-1',
      key: 'RAP-101',
      title: 'Configure automated security lint validation on code checkout',
      description: 'Set up critical linter rules checking for missing variable imports and invalid hook dependencies.',
      status: 'todo',
      type: 'task',
      priority: 'high',
      epicId: null,
      sprintId: null,
      storyPoints: 3,
      assignedTo: 'Sarah Chen',
      createdAt: '2026-05-19T08:00:00Z',
      comments: []
    },
    {
      id: 'rap-2',
      key: 'RAP-102',
      title: 'Optimize CSS bundling assets tree-shaking rules',
      description: 'Ensure Tailwind dynamic styling operates correctly without creating dead weight packages.',
      status: 'inprogress',
      type: 'story',
      priority: 'medium',
      epicId: 'epic-2',
      sprintId: null,
      storyPoints: 5,
      assignedTo: 'Emma Denyire',
      createdAt: '2026-05-20T09:00:00Z',
      comments: []
    },
    {
      id: 'rap-3',
      key: 'RAP-103',
      title: 'Update site privacy policies in root layouts',
      description: 'Replace ancient corporate boilerplates with transparent, human-readable guidelines.',
      status: 'done',
      type: 'task',
      priority: 'low',
      epicId: null,
      sprintId: null,
      storyPoints: 1,
      assignedTo: 'Johnathan Doe',
      createdAt: '2026-05-18T10:00:00Z',
      comments: [],
      linkedWikiPages: ['page-kanban-1']
    }
  ];

  const spaces: WikiSpace[] = [
    {
      id: 'space-kan',
      name: 'Governance & Compliance',
      icon: 'Shield',
      description: 'Corporate policies, regulatory baselines, privacy setups, and service level agreements.'
    }
  ];

  const pages: WikiPage[] = [
    {
      id: 'page-kanban-1',
      spaceId: 'space-kan',
      parentId: null,
      title: 'GDPR Baseline Security Rules',
      content: `# Continuous Delivery Privacy Blueprint\n\nThis page outlines standard processing safety measures for continuous delivery loops.\n\n## Principles:\n1. **Data Minimization**: Never cache secret request envelopes.\n2. **Ephemeral Pipelines**: Purge storage immediately during task completion.\n3. **Relational Sync**: Ensure state deletes cleanly propagate.`,
      lastModified: '2026-05-18T14:00:00Z',
      author: 'Johnathan Doe',
      comments: []
    }
  ];

  const boards: TrelloBoard[] = [
    { id: 'b-kan-1', name: 'Asset Pipeline Visualizer', themeColor: 'emerald' }
  ];

  const lists: TrelloList[] = [
    { id: 'l-kan-1', boardId: 'b-kan-1', name: 'To Refine', order: 1 },
    { id: 'l-kan-2', boardId: 'b-kan-1', name: 'Deployed Done', order: 2 }
  ];

  const cards: TrelloCard[] = [
    {
      id: 'c-kan-1',
      listId: 'l-kan-1',
      title: 'Review landing illustrations',
      description: 'Check contrasts in hero images to ensure readability of call-to-actions overlay.',
      tags: [{ text: 'Visual Assets', color: 'bg-emerald-100 text-emerald-800' }],
      checklist: [],
      dueDate: '2026-05-30',
      members: ['Johnathan Doe']
    }
  ];

  return { project, issues, sprints: [], spaces, pages, boards, lists, cards };
}

export function getSampleBusinessData(): {
  project: Project;
  issues: Issue[];
  sprints: Sprint[];
  spaces: WikiSpace[];
  pages: WikiPage[];
  boards: TrelloBoard[];
  lists: TrelloList[];
  cards: TrelloCard[];
} {
  const project: Project = {
    id: 'biz-proj',
    name: 'Strategic Launch Campaign',
    key: 'LAUNCH',
    template: 'business',
    description: 'Cross-functional operational hub connecting design, marketing vectors, and product announcements.',
  };

  const issues: Issue[] = [
    {
      id: 'biz-1',
      key: 'LAUNCH-101',
      title: 'Conduct press release draft reviews',
      description: 'Proofread communication statements and technical disclosures prior to wire distribution on launch day.',
      status: 'inprogress',
      type: 'task',
      priority: 'high',
      epicId: 'epic-4',
      sprintId: null,
      storyPoints: 2,
      assignedTo: 'Emma Denyire',
      createdAt: '2026-05-18T10:00:00Z',
      comments: [],
      linkedWikiPages: ['page-biz-1']
    },
    {
      id: 'biz-2',
      key: 'LAUNCH-102',
      title: 'Assemble key customer testimonial lists',
      description: 'Contact early pilot users to request permission and quotes outlining usability metrics.',
      status: 'todo',
      type: 'story',
      priority: 'medium',
      epicId: 'epic-4',
      sprintId: null,
      storyPoints: 3,
      assignedTo: 'Alex Rivera',
      createdAt: '2026-05-20T11:00:00Z',
      comments: []
    }
  ];

  const spaces: WikiSpace[] = [
    {
      id: 'space-biz',
      name: 'Launch Playbooks',
      icon: 'Rocket',
      description: 'Marketing calendars, customer communication, timelines, and branding requirements.'
    }
  ];

  const pages: WikiPage[] = [
    {
      id: 'page-biz-1',
      spaceId: 'space-biz',
      parentId: null,
      title: 'Product Announcement Outline',
      content: `# Launch Day Press Playbook\n\nThis outline guides public communication parameters:\n\n## Key Talking Points\n- **Seamless Onboarding**: One-click space creation template, tailored to any workflow.\n- **Unification**: Confluence editing side-by-side with agile boards.\n- **Resiliency**: Built-in state recovery mechanisms.\n\n## Timeline Overview\n- **T-Minus 2 Hours**: Deploy preview frames and check endpoints.\n- **T-Minus 0 Hours**: Send out wire announcements.`,
      lastModified: '2026-05-20T15:00:00Z',
      author: 'Alex Rivera',
      comments: []
    }
  ];

  const boards: TrelloBoard[] = [
    { id: 'b-biz-1', name: 'Media Content Backlog', themeColor: 'rose' }
  ];

  const lists: TrelloList[] = [
    { id: 'l-biz-1', boardId: 'b-biz-1', name: 'Social Content Hooks', order: 1 },
    { id: 'l-biz-2', boardId: 'b-biz-1', name: 'In Review', order: 2 }
  ];

  const cards: TrelloCard[] = [
    {
      id: 'c-biz-1',
      listId: 'l-biz-1',
      title: 'Draft twitter launching thread',
      description: 'Write an elegant 5-part thread focusing on visual workspaces, showcasing the template screenshots.',
      tags: [{ text: 'Marketing Copy', color: 'bg-rose-100 text-rose-800' }],
      checklist: [
        { id: 'chk-b1', text: 'Draft text', completed: true },
        { id: 'chk-b2', text: 'Select screen items', completed: false }
      ],
      dueDate: '2026-05-24',
      members: ['Emma Denyire']
    }
  ];

  return { project, issues, sprints: [], spaces, pages, boards, lists, cards };
}
