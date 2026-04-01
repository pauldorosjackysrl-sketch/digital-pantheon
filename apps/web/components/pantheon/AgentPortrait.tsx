import Image from 'next/image';

import type { Agent } from '@/lib/agents-data';

type PortraitAgent = Pick<
  Agent,
  'name' | 'avatar' | 'pantheon' | 'domain' | 'tagline' | 'portraitOverrides'
>;

type AgentPortraitProps = {
  agent: PortraitAgent;
  variant?: 'panel' | 'ribbon' | 'hero';
  className?: string;
  priority?: boolean;
};

function joinClasses(...classes: Array<string | undefined | false>) {
  return classes.filter(Boolean).join(' ');
}

export function AgentPortrait({
  agent,
  variant = 'panel',
  className,
  priority = false,
}: AgentPortraitProps) {
  const isRibbon = variant === 'ribbon';
  const isHero = variant === 'hero';
  const portraitOverride = agent.portraitOverrides?.[variant];
  const portraitSrc = portraitOverride?.src || agent.avatar;
  const objectFit = portraitOverride?.objectFit || (isHero ? 'contain' : 'cover');
  const objectPosition =
    portraitOverride?.objectPosition ||
    (isHero
      ? 'center 24%'
      : isRibbon
        ? 'center 20%'
        : 'center 22%');
  const backgroundPosition = portraitOverride?.backgroundPosition || objectPosition;

  return (
    <div
      className={joinClasses(
        'group/portrait relative isolate overflow-hidden border border-yellow-300/15',
        'bg-[linear-gradient(180deg,rgba(44,34,15,0.72),rgba(15,17,24,0.88))]',
        isHero
          ? 'min-h-[30rem] rounded-[2.25rem] sm:min-h-[36rem] xl:min-h-[42rem]'
          : isRibbon
            ? 'aspect-[16/8.75] rounded-[1.35rem]'
            : 'aspect-[5/4] rounded-[1.9rem]',
        className
      )}
    >
      {isHero && (
        <Image
          src={portraitSrc}
          alt=""
          aria-hidden="true"
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1440px) 50vw, 42vw"
          className="scale-[1.06] object-cover opacity-30 blur-[8px] saturate-[1.08]"
          style={{ objectPosition: backgroundPosition }}
        />
      )}

      <Image
        src={portraitSrc}
        alt={`${agent.name} avatar artwork`}
        fill
        priority={priority}
        sizes={
          isHero
            ? '(max-width: 768px) 100vw, (max-width: 1440px) 50vw, 42vw'
            : isRibbon
            ? '(max-width: 768px) 100vw, (max-width: 1280px) 40vw, 24vw'
            : '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 32vw'
        }
        className={joinClasses(
          'saturate-[1.04] transition-transform duration-700',
          isHero
            ? 'scale-[1.01] px-4 pt-5 pb-0 object-contain group-hover/portrait:scale-[1.03] sm:px-6 sm:pt-6'
            : 'scale-[1.01]',
          !isHero && 'group-hover/portrait:scale-[1.04]',
          isRibbon && 'group-hover/portrait:scale-[1.06]'
        )}
        style={{
          objectFit,
          objectPosition,
        }}
      />

      <div
        className={joinClasses(
          'pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(255,244,204,0.2),transparent_34%)]',
          isHero && 'bg-[radial-gradient(circle_at_50%_10%,rgba(255,244,204,0.22),transparent_36%)]'
        )}
      />
      <div
        className={joinClasses(
          'pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(8,8,12,0.04),rgba(8,8,12,0.22)_50%,rgba(8,8,12,0.56))]',
          isHero &&
            'bg-[linear-gradient(180deg,rgba(8,8,12,0.08),rgba(8,8,12,0.04)_42%,rgba(8,8,12,0.6)_100%)]'
        )}
      />
      <div
        className={joinClasses(
          'pointer-events-none absolute inset-x-0 bottom-0',
          isHero
            ? 'h-36 bg-gradient-to-t from-[#07070c] via-[#07070c]/48 to-transparent'
            : isRibbon
            ? 'h-20 bg-gradient-to-t from-[#07070c] via-[#07070c]/62 to-transparent'
            : 'h-32 bg-gradient-to-t from-[#07070c] via-[#07070c]/62 to-transparent'
        )}
      />
      <div className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-yellow-100/45 to-transparent" />

      <div
        className={joinClasses(
          'absolute inset-x-0 bottom-0 flex items-end justify-between gap-3',
          isHero ? 'p-5 sm:p-6' : isRibbon ? 'p-4' : 'p-5 sm:p-6'
        )}
      >
        <div className="min-w-0">
          <p className="mb-1 text-[10px] uppercase tracking-[0.32em] text-gold/65">
            {isRibbon ? 'Avatar Artwork' : isHero ? 'Full Figure Study' : 'Divine Portrait'}
          </p>
          <p
            className={joinClasses(
              'font-cinzel text-white',
              isHero ? 'text-xl sm:text-2xl' : isRibbon ? 'text-base' : 'text-2xl'
            )}
          >
            {agent.name}
          </p>
          <p
            className={joinClasses(
              'font-inter text-gold/80',
              isHero ? 'text-sm' : isRibbon ? 'text-xs' : 'text-sm'
            )}
          >
            {isRibbon ? agent.domain : agent.tagline}
          </p>
        </div>

        <div className="shrink-0 rounded-full border border-yellow-300/20 bg-black/30 px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-gray-200 backdrop-blur-sm">
          {agent.pantheon}
        </div>
      </div>
    </div>
  );
}
