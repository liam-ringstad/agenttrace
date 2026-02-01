'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import { Plus, Key, Copy, Check, AlertCircle, Folder, ArrowRight } from 'lucide-react';
import { api, Project, formatDate } from '@/lib/api';

function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button
            onClick={handleCopy}
            className="p-1.5 hover:bg-secondary rounded transition-colors"
            title="Copy to clipboard"
        >
            {copied ? (
                <Check className="h-4 w-4 text-green-400" />
            ) : (
                <Copy className="h-4 w-4 text-gray-500" />
            )}
        </button>
    );
}

function CreateProjectModal({
    isOpen,
    onClose,
    onCreated
}: {
    isOpen: boolean;
    onClose: () => void;
    onCreated: (project: Project) => void;
}) {
    const { getToken } = useAuth();
    const [name, setName] = useState('');
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        setCreating(true);
        setError(null);

        try {
            const token = await getToken();
            const project = await api.projects.create(name.trim(), token);
            onCreated(project);
            setName('');
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create project');
        } finally {
            setCreating(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-md mx-4 card-minimal">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-md border border-border bg-secondary">
                        <Plus className="h-4 w-4 text-white" />
                    </div>
                    <h2 className="text-lg font-semibold text-white">Create New Project</h2>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-6">
                        <label className="block text-sm text-gray-400 mb-2">
                            Project Name
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="My Agent Project"
                            className="input-minimal"
                            autoFocus
                        />
                    </div>

                    {error && (
                        <div className="mb-6 p-3 rounded-md bg-red-950/20 border border-red-900/50 text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={onClose} className="btn-outline">
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={creating || !name.trim()}
                            className="btn-solid"
                        >
                            {creating && (
                                <div className="h-4 w-4 border border-black border-t-transparent rounded-full animate-spin" />
                            )}
                            Create Project
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function ProjectsPage() {
    const { getToken } = useAuth();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const fetchProjects = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = await getToken();
            const data = await api.projects.list(token);
            setProjects(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch projects');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleProjectCreated = (project: Project) => {
        setProjects(prev => [project, ...prev]);
    };

    return (
        <div className="min-h-screen">
            <div className="max-w-4xl mx-auto px-6 py-10">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Projects</h1>
                        <p className="text-gray-500 text-sm mt-1">Manage your agent projects and API keys</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="btn-solid"
                    >
                        <Plus className="h-4 w-4" />
                        New Project
                    </button>
                </div>

                {/* Projects List */}
                {loading ? (
                    <div className="py-16 text-center">
                        <div className="w-5 h-5 mx-auto border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <p className="text-gray-500 mt-4 text-sm">Loading projects...</p>
                    </div>
                ) : error ? (
                    <div className="py-16 text-center">
                        <div className="w-12 h-12 mx-auto rounded-full bg-red-950/20 flex items-center justify-center border border-red-900/50">
                            <AlertCircle className="h-5 w-5 text-red-400" />
                        </div>
                        <p className="text-red-400 mt-4 text-sm">{error}</p>
                        <button onClick={fetchProjects} className="btn-outline mt-4">
                            Try Again
                        </button>
                    </div>
                ) : projects.length === 0 ? (
                    <div className="card-minimal py-16 text-center">
                        <div className="w-12 h-12 mx-auto rounded-full bg-secondary flex items-center justify-center border border-border mb-4">
                            <Folder className="h-5 w-5 text-gray-400" />
                        </div>
                        <p className="text-white font-medium">No projects yet</p>
                        <p className="text-gray-500 mt-2 text-sm max-w-sm mx-auto">
                            Create a project to get your API key and start tracing.
                        </p>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="btn-solid mt-6"
                        >
                            <Plus className="h-4 w-4" />
                            Create Your First Project
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {projects.map((project) => (
                            <div key={project.id} className="card-minimal-hover">
                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                    <div>
                                        <h3 className="font-semibold text-white">
                                            {project.name}
                                        </h3>
                                        <p className="text-gray-500 text-xs mt-1">
                                            Created {formatDate(project.created_at)}
                                        </p>
                                    </div>
                                    <Link
                                        href={`/dashboard?project=${project.id}`}
                                        className="btn-outline text-xs"
                                    >
                                        View Runs
                                        <ArrowRight className="h-3 w-3" />
                                    </Link>
                                </div>

                                <div className="mt-4 p-4 rounded-md bg-secondary border border-border">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Key className="h-3 w-3 text-gray-400" />
                                            <span className="text-xs text-gray-400">API Key</span>
                                        </div>
                                        <CopyButton text={project.api_key} />
                                    </div>
                                    <code className="block mt-2 text-xs font-mono text-gray-300 break-all">
                                        {project.api_key}
                                    </code>
                                </div>

                                <div className="mt-3 p-3 rounded-md bg-yellow-950/10 border border-yellow-900/30 flex items-start gap-2">
                                    <AlertCircle className="h-3 w-3 text-yellow-500 mt-0.5 shrink-0" />
                                    <p className="text-xs text-yellow-500/80">
                                        Keep your API key secret. Use environment variables in production.
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <CreateProjectModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onCreated={handleProjectCreated}
            />
        </div>
    );
}
