import { useState, useCallback, useRef, useEffect } from 'react';
import { Check, X, Eye, PenSquare, ThumbsDown, Sparkles, MessageSquare, Send, Clock, Loader2 } from 'lucide-react';
import { GeneratedFile } from '../../lib/gemini';
import { ChatMessage, PatchSuggestion, AuditLogEntry } from '../../types/patch';
import { generatePatches, applyPatchToFiles, recordAudit } from '../../services/chat/patchService';
import { requestPatchPreview } from '../../services/chat/previewService';
import EnhancedCodePreview from '../EnhancedCodePreview';
import { supabase } from '../../lib/supabase';

interface ChatAssistantProps {
  orbitId: string;
  projectFiles: GeneratedFile[];
  onFilesUpdate: (files: GeneratedFile[]) => void;
}

interface PreviewState {
  isOpen: boolean;
  loading: boolean;
  files: GeneratedFile[];
  patchId?: string;
}

const statusBadgeStyles: Record<string, string> = {
  pending: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
  accepted: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
  rejected: 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
};

export default function ChatAssistant({ orbitId, projectFiles, onFilesUpdate }: ChatAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! I can help you modify your project. Request changes like "Add a dark mode toggle" or "Update the button styles" and I\'ll generate patches you can preview and apply.',
      timestamp: new Date().toISOString()
    }
  ]);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
  const [composer, setComposer] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [preview, setPreview] = useState<PreviewState>({ isOpen: false, loading: false, files: projectFiles });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!composer.trim() || isSending) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: composer,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setComposer('');
    setIsSending(true);

    try {
      const patches = await generatePatches(composer, projectFiles);
      
      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: patches.length > 0
          ? `I've generated ${patches.length} patch${patches.length === 1 ? '' : 'es'} for your request. Review them below and accept or reject as needed.`
          : "I couldn't generate specific patches for that request. Could you provide more details?",
        suggestedPatches: patches,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: `Sorry, I encountered an error: ${error.message}. Please try again.`,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsSending(false);
    }
  }, [composer, isSending, projectFiles]);

  const updatePatchStatus = useCallback((patchId: string, status: 'accepted' | 'rejected') => {
    setMessages(prev =>
      prev.map(msg =>
        msg.suggestedPatches
          ? {
              ...msg,
              suggestedPatches: msg.suggestedPatches.map(p =>
                p.id === patchId ? { ...p, status } : p
              )
            }
          : msg
      )
    );
  }, []);

  const handleAccept = useCallback(
    async (patch: PatchSuggestion) => {
      try {
        const updatedFiles = applyPatchToFiles(patch, projectFiles);
        onFilesUpdate(updatedFiles);
        updatePatchStatus(patch.id, 'accepted');
        
        const auditEntry = recordAudit('accepted', patch, 'user');
        setAuditLog(prev => [...prev, auditEntry]);

        // Save to Supabase
        const { error } = await supabase
          .from('orbits')
          .update({
            artifacts: {
              files: updatedFiles,
              lastPatchId: patch.id,
              lastPatchTime: new Date().toISOString()
            }
          })
          .eq('id', orbitId);

        if (error) {
          console.error('Failed to save patch to database:', error);
        }
      } catch (error: any) {
        console.error('Failed to apply patch:', error);
        alert(`Failed to apply patch: ${error.message}`);
      }
    },
    [projectFiles, onFilesUpdate, updatePatchStatus, orbitId]
  );

  const handleReject = useCallback(
    (patch: PatchSuggestion) => {
      updatePatchStatus(patch.id, 'rejected');
      const auditEntry = recordAudit('rejected', patch, 'user');
      setAuditLog(prev => [...prev, auditEntry]);
    },
    [updatePatchStatus]
  );

  const handleEdit = useCallback((patch: PatchSuggestion) => {
    setComposer(`Modify: ${patch.description}. Specifically, I want to...`);
  }, []);

  const handlePreview = useCallback(
    async (patch: PatchSuggestion) => {
      setPreview({ isOpen: true, loading: true, files: projectFiles, patchId: patch.id });
      try {
        const previewFiles = await requestPatchPreview(patch, projectFiles);
        setPreview({ isOpen: true, loading: false, files: previewFiles, patchId: patch.id });
      } catch (error: any) {
        console.error('Preview failed:', error);
        setPreview({ isOpen: true, loading: false, files: projectFiles, patchId: patch.id });
      }
    },
    [projectFiles]
  );

  const closePreview = () => setPreview({ isOpen: false, loading: false, files: projectFiles });

  return (
    <div className="flex h-full flex-col bg-slate-900/70 backdrop-blur border-l border-slate-800">
      {/* Header */}
      <header className="px-4 py-3 border-b border-slate-800 flex items-center gap-3 shrink-0">
        <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <Sparkles className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <p className="text-sm uppercase tracking-wide text-slate-500">Change Assistant</p>
          <h2 className="text-base font-semibold text-slate-100">Request & apply patches</h2>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map(message => (
          <div
            key={message.id}
            className={`rounded-2xl border p-4 space-y-3 ${
              message.role === 'assistant'
                ? 'bg-slate-800/60 border-slate-700'
                : 'bg-slate-900/80 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-2 text-slate-400 text-xs">
              {message.role === 'assistant' ? (
                <Sparkles className="w-3.5 h-3.5" />
              ) : (
                <MessageSquare className="w-3.5 h-3.5" />
              )}
              <span className="font-medium uppercase tracking-wide">{message.role}</span>
              <span className="text-slate-600">·</span>
              <time>{new Date(message.timestamp).toLocaleTimeString()}</time>
            </div>
            <p className="text-sm text-slate-100">{message.content}</p>

            {message.suggestedPatches && message.suggestedPatches.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  Suggested Changes
                </p>
                {message.suggestedPatches.map(patch => (
                  <div
                    key={patch.id}
                    className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-100">{patch.description}</p>
                        <p className="text-xs text-slate-500 capitalize mt-0.5">{patch.patchType}</p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          statusBadgeStyles[patch.status ?? 'pending']
                        }`}
                      >
                        {patch.status ?? 'pending'}
                      </span>
                    </div>

                    {patch.diff && (
                      <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2 text-xs font-mono text-slate-200 overflow-x-auto">
                        <pre className="whitespace-pre-wrap">{patch.diff}</pre>
                      </div>
                    )}

                    {patch.previewFiles.length > 0 && (
                      <div className="space-y-2">
                        {patch.previewFiles.slice(0, 2).map(file => (
                          <div key={file.path}>
                            <p className="text-xs text-slate-400">{file.path}</p>
                            <pre className="mt-1 rounded-md bg-slate-950/50 border border-slate-800 p-2 text-[11px] text-slate-200 whitespace-pre-wrap max-h-32 overflow-y-auto">
                              {file.snippet.slice(0, 300)}
                              {file.snippet.length > 300 ? '...' : ''}
                            </pre>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handlePreview(patch)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                      <button
                        onClick={() => handleAccept(patch)}
                        disabled={patch.status === 'accepted'}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 disabled:cursor-not-allowed text-white transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleEdit(patch)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors"
                      >
                        <PenSquare className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleReject(patch)}
                        disabled={patch.status === 'rejected'}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-rose-600/80 hover:bg-rose-600 text-white disabled:bg-rose-900 disabled:cursor-not-allowed transition-colors"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {isSending && (
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Generating patches...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <div className="border-t border-slate-800 p-4 space-y-3 shrink-0">
        <label className="text-xs uppercase text-slate-500 tracking-wide block">Message</label>
        <textarea
          value={composer}
          onChange={e => setComposer(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder='e.g. "Add dark mode toggle" or "Update button styles"'
          className="w-full rounded-xl border border-slate-700 bg-slate-950/80 text-slate-100 text-sm p-3 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          rows={3}
          disabled={isSending}
        />
        <button
          onClick={handleSend}
          disabled={isSending || !composer.trim()}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
        >
          <Send className={`w-4 h-4 ${isSending ? 'animate-pulse' : ''}`} />
          {isSending ? 'Generating...' : 'Send request'}
        </button>
      </div>

      {/* Audit Trail */}
      {auditLog.length > 0 && (
        <div className="border-t border-slate-800 px-4 py-3 space-y-2 shrink-0 max-h-32 overflow-y-auto">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold uppercase tracking-wide">
            <Clock className="w-3.5 h-3.5" />
            Audit Trail
          </div>
          <div className="space-y-1.5">
            {auditLog.slice(-5).map(entry => (
              <div
                key={entry.id}
                className="text-xs text-slate-400 border border-slate-800 rounded-lg p-2 bg-slate-900/50"
              >
                <p className="font-medium text-slate-200 truncate">{entry.patchDescription}</p>
                <p className="text-slate-500">
                  {entry.action} by {entry.actor} · {new Date(entry.timestamp).toLocaleTimeString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {preview.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-8">
          <div className="relative w-full max-w-6xl h-[85vh] rounded-2xl border border-slate-800 overflow-hidden bg-slate-900 shadow-2xl">
            <button
              onClick={closePreview}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-slate-900/80 border border-slate-700 text-slate-200 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            {preview.loading ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
                <p className="text-sm">Generating preview environment...</p>
              </div>
            ) : (
              <EnhancedCodePreview files={preview.files} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

