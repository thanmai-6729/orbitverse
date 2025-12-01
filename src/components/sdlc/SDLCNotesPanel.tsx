import { useState } from 'react';
import { Save, FileText, Plus, X } from 'lucide-react';
import { UserMode } from '../../types/mode';

/**
 * SDLC Notes Panel
 * 
 * Allows users to store observations and notes about their project
 * across different SDLC phases, especially useful for Manual and Semi-Auto modes.
 */

interface PhaseNote {
  id: string;
  phase: string;
  content: string;
  mode: UserMode;
  timestamp: number;
}

interface SDLCNotesPanelProps {
  selectedMode?: UserMode;
}

const SDLC_PHASES = [
  'Requirement',
  'Analysis',
  'Design',
  'Implementation',
  'Testing',
  'Deployment',
  'Maintenance'
];

export default function SDLCNotesPanel({ selectedMode }: SDLCNotesPanelProps) {
  const [notes, setNotes] = useState<PhaseNote[]>([]);
  const [selectedPhase, setSelectedPhase] = useState<string>(SDLC_PHASES[0]);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState('');

  const handleAddNote = () => {
    if (!newNoteContent.trim()) return;

    const newNote: PhaseNote = {
      id: crypto.randomUUID(),
      phase: selectedPhase,
      content: newNoteContent,
      mode: selectedMode || 'manual',
      timestamp: Date.now()
    };

    setNotes([...notes, newNote]);
    setNewNoteContent('');
    setIsAddingNote(false);
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes(notes.filter(note => note.id !== noteId));
  };

  const phaseNotes = notes.filter(note => note.phase === selectedPhase);

  const handleSave = () => {
    // TODO: Save to backend/localStorage
    console.log('Saving notes:', notes);
    // Show success indicator
    const btn = document.getElementById('save-notes-btn');
    if (btn) {
      const originalHTML = btn.innerHTML;
      btn.innerHTML = '<span class="text-green-400">✓ Saved</span>';
      setTimeout(() => {
        btn.innerHTML = originalHTML;
      }, 2000);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/80">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <h3 className="font-semibold text-slate-200">SDLC Notes</h3>
          </div>
          <button
            id="save-notes-btn"
            onClick={handleSave}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            Save
          </button>
        </div>
        
        {/* Phase Selector */}
        <div className="flex gap-1 overflow-x-auto pb-1">
          {SDLC_PHASES.map((phase) => (
            <button
              key={phase}
              onClick={() => {
                setSelectedPhase(phase);
                setIsAddingNote(false);
              }}
              className={`
                px-3 py-1 text-xs font-medium rounded-lg whitespace-nowrap transition-colors
                ${selectedPhase === phase
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-300'
                }
              `}
            >
              {phase}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {selectedMode && (
          <div className="mb-4 p-2 bg-slate-800/50 rounded-lg border border-slate-700">
            <div className="text-xs text-slate-400 mb-1">Current Mode:</div>
            <div className="text-sm font-medium text-slate-200 capitalize">
              {selectedMode === 'semiauto' ? 'Semi Auto' : selectedMode === 'manual' ? 'Manual' : 'Fully Auto'}
            </div>
          </div>
        )}

        {/* Add Note Button */}
        {!isAddingNote && (
          <button
            onClick={() => setIsAddingNote(true)}
            className="w-full p-3 border-2 border-dashed border-slate-700 hover:border-blue-500/50 rounded-lg text-slate-400 hover:text-slate-300 transition-colors flex items-center justify-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Note for {selectedPhase}
          </button>
        )}

        {/* Add Note Form */}
        {isAddingNote && (
          <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
            <textarea
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              placeholder={`Add your observations about ${selectedPhase} phase...`}
              className="w-full bg-slate-900 text-slate-200 p-2 rounded border border-slate-700 focus:border-blue-500 focus:outline-none text-sm resize-none"
              rows={4}
              autoFocus
            />
            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={handleAddNote}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Save Note
              </button>
              <button
                onClick={() => {
                  setIsAddingNote(false);
                  setNewNoteContent('');
                }}
                className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Notes List */}
        {phaseNotes.length === 0 && !isAddingNote && (
          <div className="text-center py-8 text-slate-500 text-sm">
            No notes for {selectedPhase} phase yet.
            <br />
            Click "Add Note" to get started.
          </div>
        )}

        {phaseNotes.map((note) => (
          <div
            key={note.id}
            className="p-3 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded capitalize">
                  {note.mode === 'semiauto' ? 'Semi Auto' : note.mode === 'manual' ? 'Manual' : 'Auto'}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(note.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <button
                onClick={() => handleDeleteNote(note.id)}
                className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                title="Delete note"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-300 whitespace-pre-wrap">{note.content}</p>
          </div>
        ))}
      </div>

      {/* Footer Stats */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/80">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Total Notes: {notes.length}</span>
          <span>{phaseNotes.length} in {selectedPhase}</span>
        </div>
      </div>
    </div>
  );
}

