'use client';

import { Play, Clock, Activity, AlertCircle, Zap } from 'lucide-react';
import { Run, formatDuration, formatTime } from '@/lib/api';
import { useState } from 'react';
import { QuickStartModal } from './quick-start-modal';

interface TraceListProps {
    runs: Run[];
    isLoading: boolean;
    onReplay: (runId: string) => void;
}

export function TraceList({ runs, isLoading, onReplay }: TraceListProps) {
    const [isQuickStartOpen, setIsQuickStartOpen] = useState(false);
    return (
        <div className="rounded-md border border-border overflow-hidden">
            <div className="p-5 border-b border-border flex justify-between items-center bg-card">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Activity className="h-4 w-4 text-gray-400" />
                    Recent Traces
                </h2>
            </div>

            <div className="relative w-full overflow-auto">
                <table className="w-full text-sm text-left">
                    <thead>
                        <tr className="border-b border-border bg-secondary/50">
                            <th className="h-10 px-5 font-medium text-gray-500 text-xs uppercase tracking-wider">Run ID</th>
                            <th className="h-10 px-5 font-medium text-gray-500 text-xs uppercase tracking-wider">Status</th>
                            <th className="h-10 px-5 font-medium text-gray-500 text-xs uppercase tracking-wider">Start Time</th>
                            <th className="h-10 px-5 font-medium text-gray-500 text-xs uppercase tracking-wider">Duration</th>
                            <th className="h-10 px-5 font-medium text-gray-500 text-xs uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-gray-500">
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                        Fetching traces...
                                    </div>
                                </td>
                            </tr>
                        ) : runs.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-20 text-center">
                                    <div className="flex flex-col items-center gap-6">
                                        <div className="size-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-primary/20">
                                            <Zap className="size-6" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-white font-medium text-base">No traces yet.</p>
                                            <p className="text-primary/40 text-sm italic">Run your agent to unlock controllability.</p>
                                        </div>
                                        <button
                                            onClick={() => setIsQuickStartOpen(true)}
                                            className="btn-xai-primary px-8"
                                        >
                                            Quick Start Guide
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            runs.map((run) => (
                                <tr key={run.id}
                                    className="border-b border-border transition-colors hover:bg-secondary/30 cursor-pointer"
                                    onClick={() => onReplay(run.id)}
                                >
                                    <td className="p-4 font-mono text-xs text-gray-300">
                                        {run.id.substring(0, 8)}...
                                    </td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium border ${run.status === 'error'
                                            ? 'bg-red-950/30 text-red-400 border-red-900/50'
                                            : 'bg-green-950/30 text-green-400 border-green-900/50'
                                            }`}>
                                            {run.status === 'error' && <AlertCircle className="w-3 h-3 mr-1" />}
                                            {run.status || 'Success'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-gray-400 text-xs">
                                        {formatTime(run.start_time)}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center text-gray-400 text-xs">
                                            <Clock className="mr-1.5 h-3 w-3 text-gray-500" />
                                            {formatDuration(run.start_time, run.end_time)}
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onReplay(run.id);
                                            }}
                                            className="btn-ghost py-1.5 px-3 text-xs"
                                        >
                                            <Play className="h-3 w-3 fill-current" />
                                            Replay
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            <QuickStartModal isOpen={isQuickStartOpen} onClose={() => setIsQuickStartOpen(false)} />
        </div>
    );
}
