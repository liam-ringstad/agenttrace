'use client';

import { useMemo } from 'react';
import { Span, Run, formatCost, formatDuration } from '@/lib/api';
import { Minus, Plus, ArrowRight, ArrowRightCircle, CheckCircle, XCircle } from 'lucide-react';

interface DiffViewProps {
    originalRun: Run;
    replayRun: Run;
    onMerge?: () => void;
    isMerging?: boolean;
}

export function DiffView({ originalRun, replayRun, onMerge, isMerging }: DiffViewProps) {
    // Basic structured diff logic: pair spans by name/path
    // This is a naive implementation for the MVP.
    const diffs = useMemo(() => {
        const changes: any[] = [];

        // 1. Compare Run Metrics
        const costDelta = replayRun.total_cost - originalRun.total_cost;
        const timeDelta = new Date(replayRun.end_time || 0).getTime() - new Date(replayRun.start_time).getTime() -
            (new Date(originalRun.end_time || 0).getTime() - new Date(originalRun.start_time).getTime());

        // 2. Compare inputs/outputs of root spans or key nodes
        // For simple agent runs, we care about the final output
        // We'll just show High-Level Deltas for now

        return { costDelta, timeDelta };
    }, [originalRun, replayRun]);

    return (
        <div className="flex flex-col h-full bg-[#030711] border-l border-white/5 w-[350px]">
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"></span>
                    <span className="text-xs font-bold text-gray-200 uppercase tracking-widest">
                        Diff Analysis
                    </span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-purple-400 font-mono">
                    #{replayRun.id.slice(0, 4)}
                </span>
            </div>

            {/* Metrics Delta */}
            <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 gap-3">
                    <div className="bg-[#050914] rounded-lg p-3 border border-white/5 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-gray-700 to-gray-800 group-hover:from-purple-500 group-hover:to-blue-500 transition-all"></div>
                        <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-2 pl-2">Execution Outcome</div>
                        <div className="flex items-center justify-between pl-2">
                            <div className="flex items-center gap-2">
                                {originalRun.status === 'error' ? (
                                    <span className="text-xs font-bold text-red-500 flex items-center gap-1"><XCircle className="h-3 w-3" /> Failed</span>
                                ) : (
                                    <span className="text-xs font-bold text-emerald-500 flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Success</span>
                                )}
                                <ArrowRight className="h-3 w-3 text-gray-600" />
                                {replayRun.status === 'error' ? (
                                    <span className="text-xs font-bold text-red-500 flex items-center gap-1"><XCircle className="h-3 w-3" /> Failed</span>
                                ) : (
                                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 shadow-emerald-500/20"><CheckCircle className="h-3 w-3" /> Fixed</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Narrative Diff */}
                <div className="bg-[#050914] rounded-lg p-4 border border-white/5 space-y-4">
                    <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider">Changes</h3>

                    <div className="space-y-3">
                        {/* Input Change */}
                        <div className="flex items-start gap-3 text-xs bg-purple-500/5 p-2 rounded border border-purple-500/10">
                            <div className="mt-0.5 p-1 rounded bg-purple-500/20 text-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.3)]">
                                <Plus className="h-3 w-3" />
                            </div>
                            <div>
                                <div className="text-purple-300 font-medium mb-0.5">Modified Inputs</div>
                                <div className="text-gray-500">Updated parameters for <span className="text-gray-400 font-mono">Agent Step</span></div>
                            </div>
                        </div>

                        {/* Cost/Perf Impact */}
                        {diffs.costDelta < 0 && (
                            <div className="flex items-start gap-3 text-xs bg-emerald-500/5 p-2 rounded border border-emerald-500/10">
                                <div className="mt-0.5 p-1 rounded bg-emerald-500/20 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.3)]">
                                    <ArrowRightCircle className="h-3 w-3" />
                                </div>
                                <div>
                                    <div className="text-emerald-300 font-medium mb-0.5">Efficiency Gain</div>
                                    <div className="text-gray-500">
                                        Cost reduced by <span className="text-emerald-400 font-mono">{formatCost(Math.abs(diffs.costDelta))}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="mt-auto p-4 border-t border-white/5 bg-[#020408]">
                <button
                    onClick={onMerge}
                    disabled={isMerging}
                    className="
                        relative w-full h-11 bg-black text-white rounded-md font-medium text-sm 
                        flex items-center justify-center gap-2 overflow-hidden group border border-emerald-500/30
                        hover:border-emerald-500/60 transition-all
                    "
                >
                    <div className="absolute inset-0 bg-emerald-600/20 group-hover:bg-emerald-600/30 transition-colors"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

                    {isMerging ? (
                        <>
                            <div className="h-4 w-4 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin z-10" />
                            <span className="z-10 text-emerald-100">Merging...</span>
                        </>
                    ) : (
                        <>
                            <CheckCircle className="h-4 w-4 text-emerald-400 z-10" />
                            <span className="z-10 text-emerald-100 group-hover:text-white transition-colors">Commit Merge</span>
                        </>
                    )}
                </button>
                <div className="text-[10px] text-gray-600 text-center mt-3 flex items-center justify-center gap-1.5 opacity-60">
                    <div className="w-1 h-1 rounded-full bg-emerald-500"></div>
                    Mark as canonical success
                </div>
            </div>
        </div>
    );
}
