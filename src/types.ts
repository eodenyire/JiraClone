export type ProjectTemplate = 'kanban' | 'scrum' | 'business';

export interface Project {
  id: string;
  name: string;
  key: string;
  template: ProjectTemplate;
  description: string;
}

export type IssueStatus = 'todo' | 'inprogress' | 'review' | 'done';
export type IssueType = 'story' | 'bug' | 'task' | 'epic';
export type IssuePriority = 'high' | 'medium' | 'low';

export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface Issue {
  id: string;
  key: string;
  title: string;
  description: string;
  status: IssueStatus;
  type: IssueType;
  priority: IssuePriority;
  epicId: string | null;
  sprintId: string | null; // null means Backlog
  storyPoints: number;
  assignedTo: string;
  createdAt: string;
  comments: Comment[];
  linkedWikiPages?: string[]; // IDs of linked wiki pages/documents
}

export interface Epic {
  id: string;
  name: string;
  color: string;
}

export interface Sprint {
  id: string;
  name: string;
  status: 'planned' | 'active' | 'completed';
  startDate: string;
  endDate: string;
  goal: string;
}

export interface WikiSpace {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface WikiPage {
  id: string;
  spaceId: string;
  parentId: string | null;
  title: string;
  content: string;
  lastModified: string;
  author: string;
  comments: Comment[];
  linkedIssues?: string[]; // issue keys linked to this doc
}

export interface TrelloBoard {
  id: string;
  name: string;
  themeColor: string; // e.g., 'blue', 'emerald', 'purple', 'rose', 'orange'
}

export interface TrelloList {
  id: string;
  boardId: string;
  name: string;
  order: number;
}

export interface TrelloCard {
  id: string;
  listId: string;
  title: string;
  description: string;
  tags: { text: string; color: string }[];
  checklist: { id: string; text: string; completed: boolean }[];
  dueDate: string | null;
  members: string[];
}
