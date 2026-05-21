import React, { useState, useMemo } from 'react';
import { TrelloBoard, TrelloList, TrelloCard } from '../types';
import { AUTHORS } from '../utils/sampleData';
import { 
  Trello, 
  Plus, 
  Trash2, 
  Tag, 
  Calendar, 
  CheckSquare, 
  PlusCircle, 
  ArrowLeftRight, 
  Sparkles,
  ChevronRight,
  ChevronLeft,
  X,
  User,
  Info
} from 'lucide-react';

interface TrelloViewProps {
  boards: TrelloBoard[];
  lists: TrelloList[];
  cards: TrelloCard[];
  onUpdateBoards: (newBoards: TrelloBoard[]) => void;
  onUpdateLists: (newLists: TrelloList[]) => void;
  onUpdateCards: (newCards: TrelloCard[]) => void;
}

export const TrelloView: React.FC<TrelloViewProps> = ({
  boards,
  lists,
  cards,
  onUpdateBoards,
  onUpdateLists,
  onUpdateCards,
}) => {
  // Select active board
  const [selectedBoardId, setSelectedBoardId] = useState<string>(boards[0]?.id || '');
  const [isCreateBoardOpen, setIsCreateBoardOpen] = useState(false);
  const [isAddCardOpen, setIsAddCardOpen] = useState(false);
  const [activeListIdForCard, setActiveListIdForCard] = useState('');

  // Selected Card for details
  const [selectedCard, setSelectedCard] = useState<TrelloCard | null>(null);

  // New Board details State
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardColor, setNewBoardColor] = useState('indigo');

  // New List State
  const [newListName, setNewListName] = useState('');

  // New Card State
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newCardDesc, setNewCardDesc] = useState('');
  const [newCardTagText, setNewCardTagText] = useState('');
  const [newCardTagColor, setNewCardTagColor] = useState('bg-indigo-100 text-indigo-800');
  const [newCardDueDate, setNewCardDueDate] = useState('');
  const [newCardMember, setNewCardMember] = useState(AUTHORS[0]);

  // Checklist Item State
  const [newCheckItemText, setNewCheckItemText] = useState('');

  // Sorter / Filter
  const activeBoard = useMemo(() => {
    return boards.find(b => b.id === selectedBoardId) || boards[0];
  }, [boards, selectedBoardId]);

  const activeLists = useMemo(() => {
    if (!activeBoard) return [];
    return lists.filter(l => l.boardId === activeBoard.id).sort((a,b) => a.order - b.order);
  }, [lists, activeBoard]);

  const getListCards = (listId: string) => {
    return cards.filter(c => c.listId === listId);
  };

  // Actions
  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;

    const boardId = `board-${Date.now()}`;
    const newBoard: TrelloBoard = {
      id: boardId,
      name: newBoardName.trim(),
      themeColor: newBoardColor
    };

    onUpdateBoards([...boards, newBoard]);
    setSelectedBoardId(boardId);
    setIsCreateBoardOpen(false);
    
    // Add default lists for a pristine experience
    const defaultList1: TrelloList = {
      id: `list-df1-${Date.now()}`,
      boardId,
      name: 'To Do Ideas',
      order: 1
    };
    const defaultList2: TrelloList = {
      id: `list-df2-${Date.now()}`,
      boardId,
      name: 'Actively Working',
      order: 2
    };
    onUpdateLists([...lists, defaultList1, defaultList2]);

    setNewBoardName('');
  };

  const handleDeleteBoard = (boardId: string) => {
    if (confirm('Are you sure you want to delete this visual Board? Sub-cards and columns will be removed.')) {
      onUpdateBoards(boards.filter(b => b.id !== boardId));
      onUpdateLists(lists.filter(l => l.boardId !== boardId));
      setSelectedBoardId(boards[0]?.id || '');
    }
  };

  const handleAddList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim() || !activeBoard) return;

    const newList: TrelloList = {
      id: `list-${Date.now()}`,
      boardId: activeBoard.id,
      name: newListName.trim(),
      order: activeLists.length + 1
    };

    onUpdateLists([...lists, newList]);
    setNewListName('');
  };

  const handleDeleteList = (listId: string) => {
    if (confirm('Delete this Column lane? All cards inside this column list will be cleared.')) {
      onUpdateLists(lists.filter(l => l.id !== listId));
      onUpdateCards(cards.filter(c => c.listId !== listId));
    }
  };

  const handleOpenAddCard = (listId: string) => {
    setActiveListIdForCard(listId);
    setIsAddCardOpen(true);
  };

  const handleCreateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;

    const newCard: TrelloCard = {
      id: `card-${Date.now()}`,
      listId: activeListIdForCard,
      title: newCardTitle.trim(),
      description: newCardDesc.trim(),
      tags: newCardTagText ? [{ text: newCardTagText.trim(), color: newCardTagColor }] : [],
      checklist: [],
      dueDate: newCardDueDate || null,
      members: [newCardMember]
    };

    onUpdateCards([...cards, newCard]);
    setIsAddCardOpen(false);

    // Reset Form
    setNewCardTitle('');
    setNewCardDesc('');
    setNewCardTagText('');
    setNewCardDueDate('');
  };

  const handleToggleChecklist = (cardId: string, checkItemId: string) => {
    const updated = cards.map(c => {
      if (c.id === cardId) {
        return {
          ...c,
          checklist: c.checklist.map(item => {
            if (item.id === checkItemId) return { ...item, completed: !item.completed };
            return item;
          })
        };
      }
      return c;
    });
    onUpdateCards(updated);
    
    if (selectedCard?.id === cardId) {
      const target = updated.find(c => c.id === cardId);
      if (target) setSelectedCard(target);
    }
  };

  const handleAddChecklistItem = (cardId: string) => {
    if (!newCheckItemText.trim()) return;

    const newItem = {
      id: `chk-item-${Date.now()}`,
      text: newCheckItemText.trim(),
      completed: false
    };

    const updated = cards.map(c => {
      if (c.id === cardId) {
        return {
          ...c,
          checklist: [...c.checklist, newItem]
        };
      }
      return c;
    });

    onUpdateCards(updated);
    setNewCheckItemText('');

    const target = updated.find(c => c.id === cardId);
    if (target) setSelectedCard(target);
  };

  const handleDeleteCard = (cardId: string) => {
    if (confirm('Purge this card permanently?')) {
      onUpdateCards(cards.filter(c => c.id !== cardId));
      setSelectedCard(null);
    }
  };

  // Move a card to a sibling column
  const handleTransitionCard = (cardId: string, nextListId: string) => {
    const updated = cards.map(c => {
      if (c.id === cardId) {
        return { ...c, listId: nextListId };
      }
      return c;
    });
    onUpdateCards(updated);
    
    if (selectedCard?.id === cardId) {
      const target = updated.find(c => c.id === cardId);
      if (target) setSelectedCard(target);
    }
  };

  return (
    <div className="flex-grow bg-slate-50/50 flex flex-col h-screen overflow-hidden font-sans select-none">
      
      {/* Top Banner Trello Selector */}
      <div className="bg-white border-b border-slate-100 p-4 px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        
        {/* Selector and Name */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Trello className="h-5 w-5 text-rose-500 animate-pulse" />
            <h2 className="text-base font-extrabold text-slate-800 tracking-tight">Trello Canvas</h2>
          </div>
          
          <div className="h-4 w-px bg-slate-200"></div>

          {/* Selector select */}
          <div className="flex items-center gap-2">
            <select
              value={selectedBoardId}
              onChange={(e) => setSelectedBoardId(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg py-1.5 px-3 focus:outline-none focus:ring-1 focus:ring-rose-500 font-semibold text-slate-700"
            >
              {boards.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>

            <button
              onClick={() => setIsCreateBoardOpen(true)}
              className="p-1.5 hover:bg-slate-50 rounded border border-slate-150 inline-flex items-center text-xs font-semibold text-slate-500 gap-1"
              title="Add New Card Board"
            >
              <Plus className="h-3.5 w-3.5 text-rose-500" />
              <span>New Board</span>
            </button>
          </div>
        </div>

        {/* Delete Active Board */}
        {activeBoard && (
          <button
            onClick={() => handleDeleteBoard(activeBoard.id)}
            className="p-1.5 hover:bg-rose-50 rounded border border-rose-100 text-rose-600 inline-flex items-center text-xs font-semibold gap-1 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Archive Board</span>
          </button>
        )}
      </div>

      {/* CORE BOARD CANVAS: Overflow scrolling horizontally */}
      <div className="flex-1 p-6 overflow-x-auto overflow-y-hidden flex items-start gap-5">
        
        {/* Render columns representing lists */}
        {activeLists.map(list => {
          const listCards = getListCards(list.id);
          return (
            <div 
              key={list.id} 
              className="w-72 max-h-[80vh] bg-slate-100 rounded-2xl border border-slate-100 p-3.5 flex flex-col shrink-0 overflow-hidden"
            >
              {/* List Lane metadata column header */}
              <div className="flex items-center justify-between mb-3 px-1">
                <h4 className="font-extrabold text-[12.5px] text-slate-800 truncate tracking-tight">{list.name}</h4>
                
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[10px] bg-white border border-slate-200 text-slate-500 px-1.5 py-0.2 rounded-full font-bold font-mono">
                    {listCards.length}
                  </span>
                  <button
                    onClick={() => handleDeleteList(list.id)}
                    className="p-1 hover:bg-slate-200 text-slate-400 hover:text-rose-600 rounded transition"
                    title="Delete lane"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Lane Cards Scroll context */}
              <div className="flex-1 overflow-y-auto space-y-3.5 pr-0.5 max-h-[60vh]">
                {listCards.map(card => {
                  // Completion ratio for checklists
                  const chkTotal = card.checklist.length;
                  const chkDone = card.checklist.filter(i => i.completed).length;
                  const ratioPercent = chkTotal > 0 ? Math.round((chkDone / chkTotal) * 100) : 0;

                  return (
                    <div
                      key={card.id}
                      onClick={() => setSelectedCard(card)}
                      className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-3xs hover:border-rose-500/25 transition duration-150 cursor-pointer select-none"
                    >
                      {/* Tags */}
                      {card.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {card.tags.map((tag, i) => (
                            <span 
                              key={i}
                              className={`text-[8.5px] font-extrabold px-2 py-0.5 rounded tracking-wide uppercase ${tag.color}`}
                            >
                              {tag.text}
                            </span>
                          ))}
                        </div>
                      )}

                      <h5 className="text-[12.5px] font-bold text-slate-800 leading-snug">
                        {card.title}
                      </h5>

                      <p className="text-[11px] text-slate-500 mt-1 lines-clamp-2 leading-relaxed">
                        {card.description}
                      </p>

                      {/* Checklist completion tracker panel */}
                      {chkTotal > 0 && (
                        <div className="mt-3.5 space-y-1 bg-slate-50 p-2 rounded-lg border border-slate-100">
                          <div className="flex justify-between items-center text-[9.5px] font-extrabold font-mono text-slate-400 uppercase">
                            <span>Checklist progress</span>
                            <span>{chkDone}/{chkTotal}</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-rose-500 rounded-full transition-all duration-300" 
                              style={{ width: `${ratioPercent}%` }}
                            ></div>
                          </div>
                        </div>
                      )}

                      {/* Card meta footer */}
                      <div className="flex items-center justify-between border-t border-slate-50 mt-3 pt-2.5">
                        
                        {/* Due Date Indicator */}
                        {card.dueDate ? (
                          <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[9.5px]">
                            <Calendar className="h-3 w-3 text-rose-400" />
                            <span>{new Date(card.dueDate).toLocaleDateString()}</span>
                          </div>
                        ) : (
                          <span className="text-[9.5px] text-slate-400 font-medium font-mono">Unassigned date</span>
                        )}

                        {/* Avatars */}
                        <div className="flex -space-x-1.5">
                          {card.members.map((member, i) => (
                            <span 
                              key={i}
                              className="w-[21px] h-[21px] text-[8.5px] font-bold tracking-tighter uppercase bg-slate-800 text-white rounded-full flex items-center justify-center border border-white"
                              title={member}
                            >
                              {member.substring(0,2)}
                            </span>
                          ))}
                        </div>

                      </div>

                    </div>
                  );
                })}

                {listCards.length === 0 && (
                  <div className="border border-dashed border-slate-200 text-slate-400 text-[11px] rounded-xl text-center py-6">
                    Lane column empty
                  </div>
                )}
              </div>

              {/* Lane add cards bottom CTA */}
              <button
                onClick={() => handleOpenAddCard(list.id)}
                className="w-full border border-dashed border-slate-200 hover:border-slate-350 bg-white mt-3.5 p-2 rounded-xl text-center hover:bg-slate-50 text-[11.5px] font-bold text-slate-600 flex items-center justify-center gap-1 transition"
              >
                <Plus className="h-3.5 w-3.5 text-slate-500" />
                <span>Add Card Spec</span>
              </button>

            </div>
          );
        })}

        {/* Lane adding Column Trigger */}
        <div className="w-72 shrink-0 bg-white/70 border border-dashed border-slate-200 rounded-2xl p-4 flex flex-col space-y-2 select-none">
          <h4 className="text-[12px] font-bold text-slate-700">Add Column Lane</h4>
          <form onSubmit={handleAddList} className="space-y-2">
            <input
              type="text"
              required
              placeholder="E.g., Design Sync, Legal Check..."
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500"
            />
            <button
              type="submit"
              className="w-full bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold py-1.5 rounded-lg transition shadow-3xs"
            >
              Add Lane Column
            </button>
          </form>
        </div>

      </div>

      {/* MODAL 1: ADD TRELLO CARD */}
      {isAddCardOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col">
            
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="font-extrabold text-xs uppercase text-slate-400 tracking-widest font-mono flex items-center gap-1">
                <Sparkles className="h-4.5 w-4.5 text-rose-500 animate-pulse" />
                <span>Create Card Metadata</span>
              </h3>
              <button 
                onClick={() => setIsAddCardOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold hover:bg-slate-200 h-5 w-5 rounded-full flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCard} className="p-5 space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Card Title Summary</label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Refresh login screen graphics..."
                  value={newCardTitle}
                  onChange={(e) => setNewCardTitle(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Short Description</label>
                <textarea
                  placeholder="Requirements, layout notes, visual benchmarks..."
                  value={newCardDesc}
                  onChange={(e) => setNewCardDesc(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 h-16 focus:outline-none focus:ring-1 focus:ring-rose-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Custom Label Tag</label>
                  <input
                    type="text"
                    placeholder="E.g., Visual, Urgent..."
                    value={newCardTagText}
                    onChange={(e) => setNewCardTagText(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Tag Color Preset</label>
                  <select
                    value={newCardTagColor}
                    onChange={(e) => setNewCardTagColor(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2"
                  >
                    <option value="bg-indigo-100 text-indigo-800">Indigo Slate</option>
                    <option value="bg-emerald-100 text-emerald-800">Emerald Clean</option>
                    <option value="bg-rose-100 text-rose-800">Rose Urgency</option>
                    <option value="bg-amber-100 text-amber-800">Amber Warn</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Target Due Date</label>
                  <input
                    type="date"
                    value={newCardDueDate}
                    onChange={(e) => setNewCardDueDate(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Assigned Lead</label>
                  <select
                    value={newCardMember}
                    onChange={(e) => setNewCardMember(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2"
                  >
                    {AUTHORS.map(a => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 leading-normal flex items-start gap-1">
                <Info className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>Cards inside columns track quick workflow items and sync checklists elements instantly.</span>
              </p>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddCardOpen(false)}
                  className="px-4 py-2 bg-slate-100 rounded-lg hover:bg-slate-200 text-xs font-semibold text-slate-600 transition"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition shadow-xs"
                >
                  Create Card
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* MODAL 2: DETAIL VIEWER CARD & CHECKLISTS ACTION */}
      {selectedCard && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh]">
            
            <div className="p-4 bg-slate-50 border-b border-secondary flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-widest font-mono">Trello Card Spec</span>
              
              <div className="flex items-center gap-1.5 animate-in">
                <button
                  onClick={() => handleDeleteCard(selectedCard.id)}
                  className="p-1 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded text-[10.5px] transition inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Clear Card</span>
                </button>
                <button 
                  onClick={() => setSelectedCard(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold hover:bg-slate-150 h-5 w-5 rounded-full flex items-center justify-center"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              
              {/* Title Info */}
              <div>
                <h3 className="text-base font-extrabold text-slate-900 leading-tight">
                  {selectedCard.title}
                </h3>
                <p className="text-xs text-slate-500 mt-2 whitespace-pre-wrap font-medium">
                  {selectedCard.description || 'No notes or specifications entered on this canvas item.'}
                </p>
              </div>

              {/* Labels list */}
              {selectedCard.tags.length > 0 && (
                <div className="py-2.5 border-t border-b border-slate-100/70 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase text-slate-400 font-mono tracking-wider block">Assigned Labels</span>
                  <div className="flex gap-1.5">
                    {selectedCard.tags.map((tag, i) => (
                      <span key={i} className={`text-[9.5px] font-extrabold px-2.5 py-0.5 rounded uppercase ${tag.color}`}>
                        {tag.text}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Checklist Stream block */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <CheckSquare className="h-4 w-4 text-slate-500" />
                  <span>Checklist Targets ({selectedCard.checklist.filter(i => i.completed).length}/{selectedCard.checklist.length})</span>
                </h4>

                <div className="space-y-1.5">
                  {selectedCard.checklist.map(item => (
                    <div 
                      key={item.id}
                      onClick={() => handleToggleChecklist(selectedCard.id, item.id)}
                      className="flex items-center gap-2.5 p-2 border border-slate-50 hover:bg-slate-50 rounded-lg cursor-pointer text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        readOnly
                        className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 h-3.5 w-3.5 shrink-0"
                      />
                      <span className={`${item.completed ? 'line-through text-slate-400 font-medium' : 'text-slate-700 font-semibold'}`}>
                        {item.text}
                      </span>
                    </div>
                  ))}

                  {selectedCard.checklist.length === 0 && (
                    <p className="text-[11px] text-slate-400 italic">No checklist targets configured.</p>
                  )}
                </div>

                {/* Add checklists key */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="E.g., Proofread legal release statement..."
                    value={newCheckItemText}
                    onChange={(e) => setNewCheckItemText(e.target.value)}
                    className="flex-1 text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddChecklistItem(selectedCard.id);
                    }}
                  />
                  <button
                    onClick={() => handleAddChecklistItem(selectedCard.id)}
                    className="px-3 py-1.5 bg-slate-900 border text-white text-xs font-bold rounded-lg hover:bg-slate-800 transition shadow-2xs"
                  >
                    Add Point
                  </button>
                </div>
              </div>

              {/* TRANSIT CONTROL LANE SELECTOR */}
              <div className="pt-4 border-t border-slate-100 flex flex-col space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-400 font-mono tracking-wider">Transition Lane Status</span>
                <div className="flex flex-wrap gap-1.5">
                  {activeLists.map(listOption => {
                    const isSelected = listOption.id === selectedCard.listId;
                    return (
                      <button
                        key={listOption.id}
                        type="button"
                        onClick={() => handleTransitionCard(selectedCard.id, listOption.id)}
                        className={`px-3 py-1.5 text-[11px] font-bold border rounded-lg transition ${
                          isSelected 
                            ? 'bg-slate-900 border-slate-950 text-white shadow-3xs' 
                            : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                        }`}
                      >
                        {listOption.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400 select-none">
                <div className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-slate-350" />
                  <span>Lead owner: <strong>{selectedCard.members[0] || 'Emma'}</strong></span>
                </div>
                {selectedCard.dueDate && (
                  <span>Due Date: {new Date(selectedCard.dueDate).toLocaleDateString()}</span>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* MODAL 3: INJECT NEW BOARD OVERLAY */}
      {isCreateBoardOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col">
            
            <div className="p-4 border-b border-slate-100 bg-secondary flex items-center justify-between">
              <h3 className="font-bold text-xs uppercase tracking-widest text-slate-450 font-mono">Create new Canvas Board</h3>
              <button 
                onClick={() => setIsCreateBoardOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold hover:bg-slate-200 h-5 w-5 rounded-full flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBoard} className="p-5 space-y-4">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Board Name</label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Media content pipeline, Marketing visuals..."
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block">Color Trim theme</label>
                <select
                  value={newBoardColor}
                  onChange={(e) => setNewBoardColor(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-550"
                >
                  <option value="indigo">🔮 Mystic Violet</option>
                  <option value="rose">🌸 Launch Rose</option>
                  <option value="emerald">💚 Vitality Green</option>
                  <option value="orange">🍊 Solar Orange</option>
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateBoardOpen(false)}
                  className="px-4 py-2 bg-slate-100 rounded-lg hover:bg-slate-200 text-xs font-semibold text-slate-600 transition"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition shadow-xs"
                >
                  Create Board
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
