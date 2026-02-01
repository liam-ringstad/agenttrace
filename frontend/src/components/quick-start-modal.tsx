"use client"

import React from 'react'
import { X, Copy, Check } from 'lucide-react'

export const QuickStartModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const [copied, setCopied] = React.useState(false)
    const code = `pip install agenttrace\n\nfrom agenttrace import trace\n\n@trace\ndef my_agent(input_data):\n    # Your logic here\n    return result`

    const copyToClipboard = () => {
        navigator.clipboard.writeText(code)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative glass-card max-w-xl w-full p-8 animate-fade-in">
                <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white">
                    <X className="size-5" />
                </button>

                <div className="mono-tag text-indigo-400 text-xs mb-6">[ Setup Guide ]</div>
                <h2 className="text-2xl font-medium text-white mb-2">Connect Your Agent</h2>
                <p className="text-primary/40 text-sm mb-8 italic">Add 2 lines of code to start tracing and replaying.</p>

                <div className="relative group">
                    <pre className="bg-black/50 border border-white/5 rounded-xl p-6 overflow-x-auto text-sm font-mono text-indigo-300">
                        {code}
                    </pre>
                    <button
                        onClick={copyToClipboard}
                        className="absolute top-4 right-4 p-2 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-all"
                    >
                        {copied ? <Check className="size-4 text-green-400" /> : <Copy className="size-4" />}
                    </button>
                </div>

                <div className="mt-8 flex justify-end">
                    <button onClick={onClose} className="btn-xai-primary px-8">Got it</button>
                </div>
            </div>
        </div>
    )
}
