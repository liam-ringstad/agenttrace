import { Play, GitMerge, ListTree, Activity } from 'lucide-react'

const features = [
    {
        icon: ListTree,
        title: "Granular Tracing",
        description: "Capture every step, state change, and tool call in your LangGraph workflows."
    },
    {
        icon: Play,
        title: "Interactive Replay",
        description: "Step through execution history to debug complex agent interactions."
    },
    {
        icon: Activity,
        title: "Real-Time Diffing",
        description: "Compare execution runs side-by-side to identify regressions instantly."
    },
    {
        icon: GitMerge,
        title: "Live Logic Merge",
        description: "Patch agent logic on the fly and verify fixes in real-time."
    }
]

export function FeatureGrid() {
    return (
        <section className="container max-w-screen-2xl px-6 py-24 border-t border-white/5">
            <div className="mb-16">
                <h2 className="text-xs font-bold tracking-[0.2em] text-gray-500 mb-2">[ CAPABILITIES ]</h2>
                <h3 className="text-4xl font-bold text-white">Powering the next generation of agents</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {features.map((feature, i) => (
                    <div key={i} className="group relative p-8 rounded-xl border border-white/5 bg-white/5 backdrop-blur-sm transition-all hover:bg-white/10 hover:border-white/10">
                        <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-uh-navy border border-white/10 group-hover:border-uh-blue/50 group-hover:shadow-[0_0_15px_rgba(0,255,255,0.2)] transition-all">
                            <feature.icon className="h-6 w-6 text-white group-hover:text-uh-blue transition-colors" />
                        </div>
                        <h4 className="mb-3 text-xl font-bold text-white">{feature.title}</h4>
                        <p className="text-sm text-gray-400 leading-relaxed">{feature.description}</p>
                    </div>
                ))}
            </div>
        </section>
    )
}
