import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export function LandingHero() {
    return (
        <section className="relative flex min-h-[90vh] flex-col items-center justify-center overflow-hidden py-24 text-center bg-background">
            <div className="container max-w-4xl px-6 relative z-10 flex flex-col items-center">
                <div className="mb-12 animate-fade-in flex flex-col items-center">
                    <Image src="/logo.png" alt="UnrealHub" width={80} height={80} className="h-20 w-auto mb-8 invert opacity-90" />
                    <h1 className="text-5xl font-bold tracking-tight text-white sm:text-7xl md:text-8xl">
                        AgentTrace
                    </h1>
                    <p className="mt-4 text-xl text-gray-400 font-light tracking-wide uppercase">
                        Industrial-Grade AI Observability
                    </p>
                </div>

                <p className="mb-12 text-lg text-gray-500 sm:text-xl max-w-2xl mx-auto leading-relaxed animate-fade-up delay-100">
                    Trace, replay, and debug multi-agent workflows with pixel-perfect precision. A reliable console for the autonomous age.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-fade-up delay-200">
                    <Link href="/dashboard" className="btn-solid group">
                        <span className="mr-2">Start Tracing</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>

                    <Link href="/docs" className="btn-ghost">
                        Read Documentation
                    </Link>
                </div>
            </div>
        </section>
    )
}
