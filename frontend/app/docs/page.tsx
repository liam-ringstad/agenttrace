'use client';

import { Copy, Check, BookOpen, Zap, Play, GitMerge, DollarSign, Github, MessageCircle, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

function CodeBlock({ code, language = 'python' }: { code: string; language?: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="rounded-md border border-border overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-secondary border-b border-border">
                <span className="text-xs text-gray-500 font-mono">{language}</span>
                <button
                    onClick={handleCopy}
                    className="p-1 rounded hover:bg-background transition-colors"
                >
                    {copied ? (
                        <Check className="h-3.5 w-3.5 text-green-400" />
                    ) : (
                        <Copy className="h-3.5 w-3.5 text-gray-500" />
                    )}
                </button>
            </div>
            <pre className="p-4 bg-card overflow-x-auto">
                <code className="text-sm text-gray-300 font-mono">{code}</code>
            </pre>
        </div>
    );
}

function FeatureCard({ icon: Icon, title, description }: {
    icon: typeof Zap;
    title: string;
    description: string;
}) {
    return (
        <div className="card-minimal-hover">
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-md border border-border bg-secondary">
                    <Icon className="h-4 w-4 text-white" />
                </div>
                <div>
                    <h3 className="font-semibold text-white mb-1">{title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{description}</p>
                </div>
            </div>
        </div>
    );
}

export default function DocsPage() {
    const installCode = `pip install agenttrace`;

    const setupCode = `from agenttrace import AgentTrace

# Initialize with your API key
tracer = AgentTrace(api_key="at_your_api_key_here")

# Start tracing your agent
with tracer.trace("my-agent-run") as run:
    # Your agent code here
    result = agent.invoke({"input": "Hello"})
    
    # Log spans for individual steps
    with run.span("tool-call", type="tool") as span:
        span.log_input({"query": "search"})
        output = tool.run()
        span.log_output(output)`;

    const langGraphCode = `from agenttrace.integrations.langgraph import TracedGraph

# Wrap your LangGraph workflow
traced_graph = TracedGraph(
    graph=your_graph,
    tracer=tracer
)

# Run with automatic tracing
result = traced_graph.invoke({"input": "Hello"})`;

    const envCode = `# .env
AGENTTRACE_API_KEY=at_your_api_key_here

# Then in your code:
import os
from agenttrace import AgentTrace

tracer = AgentTrace(api_key=os.environ["AGENTTRACE_API_KEY"])`;

    return (
        <div className="min-h-screen">
            <div className="max-w-3xl mx-auto px-6 py-10">
                {/* Hero */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border mb-6">
                        <BookOpen className="h-3.5 w-3.5 text-gray-400" />
                        <span className="text-xs text-gray-400">Documentation</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold mb-3">
                        <span className="text-white">Get Started</span>
                    </h1>
                    <p className="text-gray-500 max-w-lg mx-auto">
                        Start tracing your AI agents in minutes. Full observability for LangGraph and multi-agent systems.
                    </p>
                </div>

                {/* Installation */}
                <section className="mb-12">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-6 h-6 rounded-md border border-border bg-secondary flex items-center justify-center">
                            <span className="text-white font-semibold text-xs">01</span>
                        </div>
                        <h2 className="text-lg font-semibold text-white">Installation</h2>
                    </div>
                    <p className="text-gray-500 text-sm mb-4">
                        Install the AgentTrace SDK using pip:
                    </p>
                    <CodeBlock code={installCode} language="bash" />
                </section>

                {/* Quick Start */}
                <section className="mb-12">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-6 h-6 rounded-md border border-border bg-secondary flex items-center justify-center">
                            <span className="text-white font-semibold text-xs">02</span>
                        </div>
                        <h2 className="text-lg font-semibold text-white">Quick Start</h2>
                    </div>
                    <p className="text-gray-500 text-sm mb-4">
                        Initialize the tracer with your API key and start logging traces:
                    </p>
                    <CodeBlock code={setupCode} language="python" />
                </section>

                {/* LangGraph Integration */}
                <section className="mb-12">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-6 h-6 rounded-md border border-border bg-secondary flex items-center justify-center">
                            <span className="text-white font-semibold text-xs">03</span>
                        </div>
                        <h2 className="text-lg font-semibold text-white">LangGraph Integration</h2>
                    </div>
                    <p className="text-gray-500 text-sm mb-4">
                        For LangGraph workflows, use our dedicated integration for automatic span creation:
                    </p>
                    <CodeBlock code={langGraphCode} language="python" />
                </section>

                {/* Environment Variables */}
                <section className="mb-12">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-6 h-6 rounded-md border border-border bg-secondary flex items-center justify-center">
                            <span className="text-white font-semibold text-xs">04</span>
                        </div>
                        <h2 className="text-lg font-semibold text-white">Production Setup</h2>
                    </div>
                    <p className="text-gray-500 text-sm mb-4">
                        Use environment variables to keep your API key secure:
                    </p>
                    <CodeBlock code={envCode} language="bash" />
                </section>

                {/* Features */}
                <section className="mb-12">
                    <h2 className="text-lg font-semibold text-white mb-6 text-center">
                        Key Features
                    </h2>

                    <div className="grid md:grid-cols-2 gap-4">
                        <FeatureCard
                            icon={Zap}
                            title="Automatic Tracing"
                            description="Capture every step and tool call in your agent workflows automatically."
                        />
                        <FeatureCard
                            icon={Play}
                            title="Interactive Replay"
                            description="Replay any run from any point with modified inputs."
                        />
                        <FeatureCard
                            icon={GitMerge}
                            title="Canonical Merging"
                            description="Mark successful replay runs as canonical to track fixes."
                        />
                        <FeatureCard
                            icon={DollarSign}
                            title="Cost Tracking"
                            description="Monitor token usage and costs across all runs."
                        />
                    </div>
                </section>

                {/* CTA */}
                <section className="mb-12">
                    <div className="card-minimal text-center py-10">
                        <h2 className="text-xl font-semibold text-white mb-3">
                            Ready to trace?
                        </h2>
                        <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
                            Create a project to get your API key and start tracing your AI agents.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <Link href="/projects" className="btn-solid">
                                <Zap className="h-4 w-4" />
                                Create Project
                            </Link>
                            <a
                                href="https://github.com/unrealhub/agenttrace"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-outline"
                            >
                                <Github className="h-4 w-4" />
                                View on GitHub
                            </a>
                        </div>
                    </div>
                </section>

                {/* Support */}
                <section className="text-center pb-10">
                    <h2 className="text-lg font-semibold text-white mb-3">Need Help?</h2>
                    <p className="text-gray-500 text-sm mb-4">
                        Join our Discord community or open an issue on GitHub for support.
                    </p>
                    <a
                        href="#"
                        className="btn-outline inline-flex"
                    >
                        <MessageCircle className="h-4 w-4" />
                        Join Discord
                    </a>
                </section>
            </div>
        </div>
    );
}
