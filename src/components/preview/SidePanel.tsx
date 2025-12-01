import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, MessageSquare, Terminal as TerminalIcon, Trash2 } from 'lucide-react';
import { chatWithAgent } from '../../lib/gemini';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
}

interface SidePanelProps {
    context?: string;
    orbitId?: string;
    consoleLogs?: string[];
}

export default function SidePanel({ context = '', orbitId = '', consoleLogs: externalLogs = [] }: SidePanelProps) {
    const [activeTab, setActiveTab] = useState<'chat' | 'console'>('chat');
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'assistant',
            content: 'Hello! I can help you understand the generated code, explain components, or answer questions about the project structure.',
            timestamp: Date.now()
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [consoleLogs, setConsoleLogs] = useState<string[]>([
        '[System] Console initialized',
        '[Info] Project loaded successfully',
    ]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const consoleEndRef = useRef<HTMLDivElement>(null);

    // Update console logs when external logs change
    useEffect(() => {
        if (externalLogs.length > 0) {
            setConsoleLogs(prev => [...prev, ...externalLogs]);
        }
    }, [externalLogs]);

    const scrollToBottom = (ref: React.RefObject<HTMLDivElement>) => {
        ref.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (activeTab === 'chat') {
            scrollToBottom(messagesEndRef);
        } else {
            scrollToBottom(consoleEndRef);
        }
    }, [messages, consoleLogs, activeTab]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const enhancedContext = `${context}\nOrbit ID: ${orbitId}\nUser is viewing the generated project results.`;
            const response = await chatWithAgent(input, enhancedContext);

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: response,
                timestamp: Date.now()
            };
            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: "I'm sorry, I encountered an error. Please try again.",
                timestamp: Date.now()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleClearConsole = () => {
        setConsoleLogs(['[System] Console cleared']);
    };

    return (
        <div className="h-full bg-slate-900 border-l border-slate-800 flex flex-col">
            {/* Tabs */}
            <div className="flex items-center gap-1 px-2 py-2 bg-slate-800/50 border-b border-slate-700 shrink-0">
                <button
                    onClick={() => setActiveTab('chat')}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${activeTab === 'chat'
                            ? 'bg-slate-700 text-slate-200'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                        }`}
                >
                    <MessageSquare className="w-3 h-3" />
                    Chat Assistant
                </button>
                <button
                    onClick={() => setActiveTab('console')}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors flex items-center gap-1.5 ${activeTab === 'console'
                            ? 'bg-slate-700 text-slate-200'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                        }`}
                >
                    <TerminalIcon className="w-3 h-3" />
                    Console ({consoleLogs.length})
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden flex flex-col">
                {activeTab === 'chat' ? (
                    <>
                        {/* Chat Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                                >
                                    <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-700' : 'bg-blue-500/20'
                                            }`}
                                    >
                                        {msg.role === 'user' ? (
                                            <User className="w-4 h-4 text-slate-300" />
                                        ) : (
                                            <Bot className="w-4 h-4 text-blue-400" />
                                        )}
                                    </div>
                                    <div
                                        className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user'
                                                ? 'bg-blue-600 text-white rounded-tr-none'
                                                : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
                                            }`}
                                    >
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex gap-3">
                                    <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                                        <Bot className="w-4 h-4 text-blue-400" />
                                    </div>
                                    <div className="bg-slate-800 border border-slate-700 p-3 rounded-2xl rounded-tl-none">
                                        <div className="flex gap-1">
                                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                            <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Chat Input */}
                        <div className="p-3 bg-slate-800/30 border-t border-slate-700 shrink-0">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Ask about the code..."
                                    disabled={isLoading}
                                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500/50 transition-colors disabled:opacity-50"
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!input.trim() || isLoading}
                                    className="p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                                >
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        {/* Console Logs */}
                        <div className="flex-1 overflow-y-auto p-3 font-mono text-xs bg-slate-950">
                            {consoleLogs.map((log, index) => (
                                <div
                                    key={index}
                                    className={`py-0.5 ${log.includes('[Error]')
                                            ? 'text-red-400'
                                            : log.includes('[Warning]')
                                                ? 'text-yellow-400'
                                                : log.includes('[Info]')
                                                    ? 'text-blue-400'
                                                    : 'text-slate-400'
                                        }`}
                                >
                                    {log}
                                </div>
                            ))}
                            <div ref={consoleEndRef} />
                        </div>

                        {/* Console Actions */}
                        <div className="p-2 bg-slate-800/30 border-t border-slate-700 shrink-0 flex justify-end">
                            <button
                                onClick={handleClearConsole}
                                className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded transition-colors flex items-center gap-1.5"
                            >
                                <Trash2 className="w-3 h-3" />
                                Clear Console
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
