'use client';

import { useState, useEffect } from 'react';
import { Play, RotateCcw, Check, AlertCircle } from 'lucide-react';
import { Span } from '@/lib/api';

interface ReplaySandboxProps {
    span: Span;
    onReplay: (inputs: Record<string, unknown>) => Promise<void>;
}

export function ReplaySandbox({ span, onReplay }: ReplaySandboxProps) {
    const [inputJson, setInputJson] = useState('');
    const [isValid, setIsValid] = useState(true);
    const [isRunning, setIsRunning] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Reset inputs when span changes
    useEffect(() => {
        try {
            const formatted = JSON.stringify(span.inputs || {}, null, 2);
            setInputJson(formatted);
            setIsValid(true);
            setError(null);
        } catch (e) {
            setInputJson('{}');
        }
    }, [span.id, span.inputs]);

    const handleFormat = () => {
        try {
            const parsed = JSON.parse(inputJson);
            setInputJson(JSON.stringify(parsed, null, 2));
            setIsValid(true);
            setError(null);
        } catch (e) {
            setIsValid(false);
            setError('Invalid JSON syntax');
        }
    };

    const handleReplay = async () => {
        if (!isValid) return;

        setIsRunning(true);
        setError(null);

        try {
            const inputs = JSON.parse(inputJson);
            await onReplay(inputs);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Replay failed');
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#030711]">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        Replay Sandbox
                    </span>
                    {error && (
                        <span className="text-xs text-red-400 flex items-center gap-1 bg-red-950/20 px-2 py-0.5 rounded border border-red-900/30">
                            <AlertCircle className="h-3 w-3" />
                            {error}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleFormat}
                        className="p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded transition-colors text-xs font-mono"
                        title="Format JSON"
                    >
                        Format
                    </button>
                </div>
            </div>

            {/* Editor Area */}
            <div className="flex-1 relative group">
                <textarea
                    value={inputJson}
                    onChange={(e) => {
                        setInputJson(e.target.value);
                        setError(null); // Clear error on edit
                        try {
                            JSON.parse(e.target.value);
                            setIsValid(true);
                        } catch {
                            setIsValid(false);
                        }
                    }}
                    className={`
                        w-full h-full bg-[#050914] text-sm font-mono p-4 resize-none outline-none
                        text-gray-300 placeholder-gray-600
                        selection:bg-purple-500/30
                        border-none focus:ring-0
                        ${!isValid ? 'bg-red-950/5' : ''}
                    `}
                    spellCheck={false}
                />

                {/* Floating Action Button */}
                <div className="absolute bottom-6 right-6 flex items-center gap-4">
                    <button
                        onClick={handleReplay}
                        disabled={!isValid || isRunning}
                        className={`
                            h-10 px-5 rounded-full font-medium text-sm flex items-center gap-2 shadow-lg transition-all
                            ${isValid && !isRunning
                                ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-900/20 hover:shadow-purple-700/40 hover:-translate-y-0.5'
                                : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
                            }
                        `}
                    >
                        {isRunning ? (
                            <>
                                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Replaying...
                            </>
                        ) : (
                            <>
                                <Play className="h-3.5 w-3.5 fill-current" />
                                Run Replay
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Status Bar */}
            <div className="px-4 py-2 border-t border-white/5 bg-[#020408] flex items-center justify-between text-[10px] text-gray-600 font-mono uppercase tracking-wider">
                <span>Target: {span.name} ({span.id.slice(0, 8)})</span>
                <span>{isValid ? 'Ready' : 'Invalid JSON'}</span>
            </div>
        </div>
    );
}
