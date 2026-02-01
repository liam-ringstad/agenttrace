'use client';

import { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown, Users, Wrench, GitMerge, AlertCircle, Clock, Database, Terminal } from 'lucide-react';
import { Span, formatDuration, formatCost } from '@/lib/api';

interface TraceTreeProps {
    spans: Span[];
    onSpanSelect?: (span: Span) => void;
    selectedSpanId?: string | null;
}

interface TreeNode {
    span: Span;
    children: TreeNode[];
}

export function TraceTree({ spans, onSpanSelect, selectedSpanId }: TraceTreeProps) {
    // 1. Build Tree Structure
    const tree = useMemo(() => {
        const spanMap = new Map<string, TreeNode>();
        const roots: TreeNode[] = [];

        // Initialize nodes
        spans.forEach(span => {
            spanMap.set(span.id, { span, children: [] });
        });

        // Build hierarchy
        spans.forEach(span => {
            const node = spanMap.get(span.id)!;
            if (span.parent_id && spanMap.has(span.parent_id)) {
                spanMap.get(span.parent_id)!.children.push(node);
            } else {
                roots.push(node);
            }
        });

        // Sort by start_time
        const sortNodes = (nodes: TreeNode[]) => {
            nodes.sort((a, b) => new Date(a.span.start_time).getTime() - new Date(b.span.start_time).getTime());
            nodes.forEach(n => sortNodes(n.children));
        };
        sortNodes(roots);

        return roots;
    }, [spans]);

    return (
        <div className="flex flex-col gap-1 text-sm">
            {tree.map(node => (
                <TraceNode
                    key={node.span.id}
                    node={node}
                    depth={0}
                    onSelect={onSpanSelect}
                    isSelected={selectedSpanId === node.span.id}
                />
            ))}
        </div>
    );
}

function TraceNode({
    node,
    depth,
    onSelect,
    isSelected
}: {
    node: TreeNode;
    depth: number;
    onSelect?: (span: Span) => void;
    isSelected: boolean;
}) {
    const [isExpanded, setIsExpanded] = useState(true);
    const { span, children } = node;
    const hasChildren = children.length > 0;

    const getIcon = () => {
        switch (span.type) {
            case 'agent': return <Users className="h-4 w-4 text-purple-400" />;
            case 'tool': return <Wrench className="h-4 w-4 text-cyan-400" />;
            case 'chain': return <GitMerge className="h-4 w-4 text-emerald-400" />;
            case 'network': return <Database className="h-4 w-4 text-blue-400" />;
            default: return <Terminal className="h-4 w-4 text-gray-400" />;
        }
    };

    const hasError = !!span.error;
    const duration = formatDuration(span.start_time, span.end_time);

    return (
        <div className="flex flex-col">
            <div
                className={`
                    flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer transition-colors
                    ${isSelected ? 'bg-white/10 border border-white/20' : 'hover:bg-white/5 border border-transparent'}
                    ${hasError ? 'border-red-900/50 bg-red-950/10' : ''}
                `}
                style={{ marginLeft: `${depth * 16}px` }}
                onClick={(e) => {
                    e.stopPropagation();
                    onSelect?.(span);
                }}
            >
                {/* Toggle / Spacer */}
                <div
                    className="w-4 h-4 flex items-center justify-center shrink-0 cursor-pointer"
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsExpanded(!isExpanded);
                    }}
                >
                    {hasChildren && (
                        isExpanded ? <ChevronDown className="h-3 w-3 text-gray-500" /> : <ChevronRight className="h-3 w-3 text-gray-500" />
                    )}
                </div>

                {/* Icon */}
                <div className="shrink-0 opacity-90">
                    {getIcon()}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 min-w-0">
                        <span className={`font-mono font-medium truncate ${hasError ? 'text-red-400' : 'text-gray-200'}`}>
                            {span.name}
                        </span>
                        {span.type !== 'chain' && (
                            <span className="text-xs text-gray-500 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                                {span.type}
                            </span>
                        )}
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center gap-3 shrink-0 text-xs text-gray-500 font-mono">
                        {(span.meta?.tokens as number) > 0 && (
                            <span>{(span.meta?.tokens as number)} tok</span>
                        )}
                        {(span.meta?.cost as number) > 0 && (
                            <span>{formatCost(span.meta?.cost as number)}</span>
                        )}
                        <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {duration}
                        </span>
                    </div>
                </div>
            </div>

            {hasChildren && isExpanded && (
                <div className="flex flex-col gap-1 mt-1 relative">
                    {/* Guide line */}
                    <div
                        className="absolute w-px bg-white/10 top-0 bottom-2"
                        style={{ left: `${(depth * 16) + 19}px` }}
                    />
                    {children.map(child => (
                        <TraceNode
                            key={child.span.id}
                            node={child}
                            depth={depth + 1}
                            onSelect={onSelect}
                            isSelected={isSelected}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
