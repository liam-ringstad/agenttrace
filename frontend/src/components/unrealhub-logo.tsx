"use client"

import React from 'react'

export function UnrealHubLogo({ className = "h-8" }: { className?: string }) {
    return (
        <div className={`flex items-center gap-4 ${className}`}>
            <img
                src="/logo.svg"
                alt="UnrealHub Logo"
                className="h-14 w-auto"
            />
            <span className="font-bold text-xl tracking-tight text-white">
                UnrealHub <span className="font-light text-primary/40 ml-1">AgentTrace</span>
            </span>
        </div>
    )
}
