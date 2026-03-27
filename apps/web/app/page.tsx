'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles } from 'lucide-react';

import { AnimatedShaderHero } from '@/components/ui/animated-shader-hero';
import { ShaderAnimation } from '@/components/ui/shader-animation';
import { agents } from '@/lib/agents-data';

const featuredAgents = agents.slice(0, 5);

export default function HomePage() {
  const router = useRouter();

  return (
    <main className="bg-black text-white">
      <AnimatedShaderHero
        trustBadge={{ text: 'Pantheon AI System', icons: ['✦', '✦', '✦'] }}
        headline={{ line1: 'Animated Shader', line2: 'Pantheon' }}
        subtitle="A reference-led landing hero built around the provided shader components, with only light Pantheon branding layered over the original full-screen visual feel."
        buttons={{
          primary: {
            text: 'Enter Pantheon',
            onClick: () => router.push('/dashboard/pantheon'),
          },
          secondary: {
            text: 'See Agents',
            onClick: () => {
              document.getElementById('agents-preview')?.scrollIntoView({ behavior: 'smooth' });
            },
          },
        }}
      >
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 opacity-55 mix-blend-screen">
            <ShaderAnimation className="h-full w-full" />
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_28%,rgba(0,0,0,0.36)_72%,rgba(0,0,0,0.82)_100%)]" />
        </div>

        <div className="absolute inset-x-0 bottom-8 z-20 px-6 sm:px-8">
          <div className="mx-auto flex max-w-5xl flex-col gap-4 rounded-[28px] border border-white/10 bg-black/25 p-5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-orange-200/60">Reference Fidelity</p>
              <p className="mt-2 max-w-2xl text-sm text-orange-50/80 sm:text-base">
                Full-screen shader hero first, aliimam-style shader animation overlaid second, no gate scene.
              </p>
            </div>
            <div className="flex items-center gap-3 self-start sm:self-auto">
              <div className="flex -space-x-3">
                {featuredAgents.map((agent) => (
                  <img
                    key={agent.id}
                    src={agent.avatar}
                    alt={agent.name}
                    className="h-11 w-11 rounded-full border border-orange-200/30 object-cover shadow-[0_0_25px_rgba(251,191,36,0.15)]"
                  />
                ))}
              </div>
              <div className="text-sm text-orange-50/75">
                <div className="font-medium text-white">25 active agents</div>
                <div>Greek, Norse, Egyptian, and more</div>
              </div>
            </div>
          </div>
        </div>
      </AnimatedShaderHero>

      <section
        id="agents-preview"
        className="relative overflow-hidden border-t border-white/10 bg-[linear-gradient(180deg,#050505_0%,#0b0702_100%)] px-6 py-20 sm:px-8"
      >
        <div className="absolute inset-0 opacity-20">
          <ShaderAnimation className="h-full w-full" />
        </div>

        <div className="relative mx-auto max-w-6xl">
          <div className="mb-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.3em] text-orange-200/70">
              <Sparkles className="h-3.5 w-3.5" />
              Pantheon Preview
            </div>
            <h2 className="mt-6 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Keep the branding, not the custom scene.
            </h2>
            <p className="mt-4 text-base leading-7 text-orange-50/75 sm:text-lg">
              This section stays secondary to the shader-led hero and only reinforces Pantheon identity with agent cards and direct navigation.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {featuredAgents.map((agent) => (
              <button
                key={agent.id}
                type="button"
                onClick={() => router.push(`/dashboard/pantheon/${agent.id}`)}
                className="group overflow-hidden rounded-[24px] border border-white/10 bg-white/5 text-left backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-orange-200/30 hover:bg-white/8"
              >
                <div className="aspect-[4/5] overflow-hidden">
                  <img
                    src={agent.avatar}
                    alt={agent.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-2 p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-orange-200/60">{agent.domain}</p>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{agent.name}</h3>
                      <p className="text-sm text-orange-50/65">{agent.title}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-orange-200/70 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
