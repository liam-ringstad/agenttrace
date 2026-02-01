export function Logo({ className = "h-8 w-8" }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <defs>
                <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#00FFFF" />
                </linearGradient>
                <filter id="logoGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>
            <g filter="url(#logoGlow)">
                {/* Left vertical bar of U */}
                <path
                    d="M12 10 L12 70 Q12 88 30 88 L38 88 L38 75 L30 75 Q25 75 25 70 L25 10 Z"
                    fill="url(#logoGrad)"
                />
                {/* Middle vertical bar */}
                <path
                    d="M42 10 L42 88 L55 88 L55 10 Z"
                    fill="url(#logoGrad)"
                />
                {/* Right vertical bar of H */}
                <path
                    d="M75 10 L75 88 L88 88 L88 10 Z"
                    fill="url(#logoGrad)"
                />
                {/* H crossbar */}
                <path
                    d="M55 42 L75 42 L75 56 L55 56 Z"
                    fill="url(#logoGrad)"
                />
            </g>
        </svg>
    );
}

export function LogoFull({ className = "" }: { className?: string }) {
    return (
        <div className={`flex items-center gap-3 ${className}`}>
            <Logo className="h-8 w-8" />
            <span className="text-xl font-bold tracking-tight bg-gradient-neon bg-clip-text text-transparent">
                UnrealHub
            </span>
        </div>
    );
}

export function LogoMark() {
    return (
        <div className="flex items-center gap-3">
            <Logo className="h-8 w-8" />
            <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight">AgentTrace</span>
                <span className="text-[10px] font-medium text-neon-cyan/70 tracking-widest uppercase -mt-0.5">
                    by UnrealHub
                </span>
            </div>
        </div>
    );
}
