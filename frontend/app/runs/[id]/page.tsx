'use client';

import { useAuth } from '@clerk/nextjs';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, Run, Span } from '@/lib/api';
import { TraceTree } from '@/components/trace-tree';
import { ReplaySandbox } from '@/components/replay-sandbox';
import { DiffView } from '@/components/diff-view';
import { AlertCircle, ArrowLeft, Play, Layout, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function RunDetailsPage() {
    const { getToken, isLoaded, isSignedIn } = useAuth();
    const params = useParams();
    const router = useRouter(); // Initialized useRouter
    const runId = params.id as string;

    const [run, setRun] = useState<Run | null>(null);
    const [parentRun, setParentRun] = useState<Run | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedSpan, setSelectedSpan] = useState<Span | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isMerging, setIsMerging] = useState(false);

    useEffect(() => {
        async function fetchRun() {
            if (!isLoaded) return;
            try {
                const token = await getToken();
                const data = await api.runs.get(runId, token);
                setRun(data);

                // Fetch parent run if this is a replay
                if (data.parent_run_id) {
                    try {
                        const parent = await api.runs.get(data.parent_run_id, token);
                        setParentRun(parent);
                        // If this is a replay and the parent run is still running,
                        // or if the current run is still running, we might want to refresh.
                        // This is a basic check; more sophisticated polling might be needed for real-time updates.
                        if (parent.status === 'running' || data.status === 'running') {
                            // Optionally, set up a refresh interval or trigger a re-fetch
                            // For now, just noting the condition.
                            console.log("Parent or current run is still running, consider refreshing.");
                        }
                    } catch (e) {
                        console.error("Failed to fetch parent run", e);
                    }
                }

                if (data.spans && data.spans.length > 0) {
                    const root = data.spans.find(s => !s.parent_id) || data.spans[0];
                    setSelectedSpan(root);
                }
            } catch (err: any) {
                setError(err.message || 'Failed to fetch run');
                console.error('Failed to load trace', err);
            } finally {
                setLoading(false);
            }
        }

        fetchRun();
    }, [isLoaded, isSignedIn, runId, getToken]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#030711] text-white flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
                    <p className="text-gray-400 font-mono text-sm">Loading trace data...</p>
                </div>
            </div>
        );
    }

    if (error || !run) {
        return (
            <div className="min-h-screen bg-[#030711] text-white flex items-center justify-center">
                <div className="flex flex-col items-center gap-4 p-8 border border-red-900/50 bg-red-950/10 rounded-lg">
                    <AlertCircle className="h-8 w-8 text-red-500" />
                    <p className="text-red-300 font-mono">{error || 'Run not found'}</p>
                    <Link href="/projects" className="text-sm text-gray-400 hover:text-white underline">
                        Return to Projects
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#030711] text-white flex flex-col font-sans selection:bg-purple-500/30">
            {/* Header */}
            <header className="h-14 border-b border-white/5 bg-white/5 backdrop-blur-md flex items-center px-6 justify-between shrink-0 z-10 sticky top-0">
                <div className="flex items-center gap-4">
                    <Link href={`/projects`} className="text-gray-400 hover:text-white transition-colors">
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div className="h-6 w-px bg-white/10" />
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <h1 className="font-semibold text-sm tracking-wide">
                                {run.name || 'Untitled Run'}
                            </h1>
                            <span className={`
                                text-[10px] px-1.5 rounded uppercase tracking-wider font-bold
                                ${run.status === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : ''}
                                ${run.status === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : ''}
                                ${run.status === 'running' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 animate-pulse' : ''}
                            `}>
                                {run.status}
                            </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500 font-mono">
                            <span>{run.id.slice(0, 8)}</span>
                            <span>•</span>
                            <span>{new Date(run.start_time).toLocaleString()}</span>
                            {parentRun && (
                                <span className="flex items-center gap-1 text-purple-400">
                                    <span className="w-1 h-1 rounded-full bg-current" />
                                    Replay of {parentRun.id.slice(0, 8)}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {run.is_canonical && (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Canonical</span>
                        </div>
                    )}
                    {/* Placeholder for future Replay actions */}
                </div>
            </header>

            {/* Main Content - Split Pane */}
            <main className="flex-1 flex overflow-hidden">
                {/* Left Pane: Trace Tree */}
                <div className="w-[400px] border-r border-white/5 bg-[#050914] flex flex-col overflow-hidden shrink-0">
                    <div className="p-3 border-b border-white/5 flex items-center justify-between text-xs text-gray-400 bg-white/5 font-medium uppercase tracking-wider">
                        <span>Execution Tree</span>
                        <span>{run.spans?.length || 0} Spans</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                        {run.spans ? (
                            <TraceTree
                                spans={run.spans}
                                onSpanSelect={setSelectedSpan}
                                selectedSpanId={selectedSpan?.id}
                            />
                        ) : (
                            <div className="p-8 text-center text-gray-500 text-sm">No spans recorded</div>
                        )}
                    </div>
                </div>

                {/* Right Pane: Span Details / Sandbox */}
                <div className="flex-1 flex flex-col bg-[#030711] overflow-hidden">
                    {selectedSpan ? (
                        <div className="flex-1 flex flex-col overflow-hidden">
                            {/* Span Header */}
                            <div className="h-12 border-b border-white/5 px-6 flex items-center justify-between bg-white/[0.02]">
                                <div className="flex items-center gap-3">
                                    <span className="font-mono text-sm font-medium text-gray-200">
                                        {selectedSpan.name}
                                    </span>
                                    <span className="px-2 py-0.5 rounded text-[10px] bg-white/5 border border-white/10 text-gray-400 uppercase tracking-widest">
                                        {selectedSpan.type}
                                    </span>
                                    <span className="text-xs text-gray-500 font-mono">
                                        {selectedSpan.id}
                                    </span>
                                </div>
                                {/* Future: Run Replay Button */}
                            </div>

                            {/* Span Content */}
                            <div className="flex-1 overflow-y-auto p-0 scrollbar-thin scrollbar-thumb-white/10">
                                <div className="grid grid-cols-2 h-full">
                                    {/* Left: Replay Sandbox (Inputs) */}
                                    <div className="border-r border-white/5 h-full overflow-hidden">
                                        <ReplaySandbox
                                            span={selectedSpan}
                                            onReplay={async (inputs) => {
                                                const token = await getToken();
                                                // Trigger Replay
                                                try {
                                                    const newRun = await api.runs.replay(run.id, selectedSpan.id, inputs, token);
                                                    toast.success('Replay started!');
                                                    router.push(`/runs/${newRun.id}`);
                                                } catch (e) {
                                                    toast.error('Replay failed to start');
                                                }
                                            }}
                                        />
                                    </div>

                                    {/* Right: Outputs & Error */}
                                    <div className="flex flex-col h-full bg-[#030711]">
                                        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-white/[0.02]">
                                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                                                {selectedSpan.error ? 'Error Output' : 'Result Output'}
                                            </span>
                                        </div>
                                        <div className={`
                                            flex-1 p-4 font-mono text-sm overflow-auto whitespace-pre-wrap
                                            ${selectedSpan.error
                                                ? 'bg-red-950/10 text-red-200'
                                                : 'text-gray-300'
                                            }
                                        `}>
                                            {selectedSpan.error
                                                ? selectedSpan.error
                                                : JSON.stringify(selectedSpan.outputs || {}, null, 2)
                                            }
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-500 gap-4">
                            <Layout className="h-12 w-12 opacity-20" />
                            <p className="font-mono text-sm">Select a span to view details</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
