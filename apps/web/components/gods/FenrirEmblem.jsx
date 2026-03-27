export default function FenrirEmblem() {
  return (
    <div className="emblem-card card-fenrir">
      <div className="avatar-container fenrir" title="Fenrir - Ragnarok & Destruction">
        <svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
          <defs>
            {/* 1. Glacial Ice & Pitch Black Void Background */}
            <radialGradient id="fe-bgGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0F172A" /> {/* Deep Slate */}
              <stop offset="50%" stopColor="#020617" /> {/* Pitch Black */}
              <stop offset="85%" stopColor="#061226" /> {/* Midnight Ice */}
              <stop offset="100%" stopColor="#000000" />
            </radialGradient>

            {/* Glowing Glacial Fissure Core */}
            <radialGradient id="fe-frostCore" cx="50%" cy="50%" r="40%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="20%" stopColor="#38BDF8" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#1D4ED8" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0B0000" stopOpacity="0" />
            </radialGradient>

            {/* 2. Frozen Metals & Chains */}
            {/* Gleipnir Silver (The magical cursed chain) */}
            <linearGradient id="fe-gleipnir" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="50%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>

            {/* Frost-bitten Iron */}
            <linearGradient id="fe-iceIron" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="40%" stopColor="#1E3A8A" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>

            {/* 3. Frost / Aggression Filters */}
            <filter id="fe-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="fe-glowStrong" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="15" result="blur" />
              <feComponentTransfer in="blur" result="glow1">
                <feFuncA type="linear" slope="3" />
              </feComponentTransfer>
              <feMerge>
                <feMergeNode in="glow1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Claw Scratch Distortion Filter */}
            <filter id="fe-shatter" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.1" numOctaves="1" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="30" xChannelSelector="R" yChannelSelector="G" />
            </filter>

            <clipPath id="fe-clip">
              <circle cx="250" cy="250" r="230" />
            </clipPath>

            {/* Broken Chain Link (Representing the breaking of Gleipnir) */}
            <g id="fe-brokenChain">
              <path d="M 0 -20 A 10 10 0 0 1 20 -20 L 20 20 A 10 10 0 0 1 0 20 L 0 5" fill="none" stroke="url(#fe-gleipnir)" strokeWidth="8" />
              {/* Shatter line */}
              <polygon points="-5,5 15,10 -5,15" fill="#38BDF8" filter="url(#fe-glow)" />
            </g>

            {/* Jagged Ice Fang */}
            <polygon id="fe-iceFang" points="250,30 260,140 250,130 240,140" fill="url(#fe-iceIron)" stroke="#38BDF8" strokeWidth="1" />
          </defs>

          {/* ========================================== */}
          {/* BASE SHIELD & ICE CORE                       */}
          {/* ========================================== */}
          <circle cx="250" cy="250" r="235" fill="url(#fe-bgGrad)" />
          
          {/* Unstable shattering reality overlay */}
          <circle cx="250" cy="250" r="235" fill="#38BDF8" opacity="0.1" filter="url(#fe-shatter)" style={{mixBlendMode: 'color-dodge'}} className="anim-pulse" style={{ animationDuration: '0.5s' }} />
          
          {/* The Frozen Eye / Void Core */}
          <circle cx="250" cy="250" r="140" fill="url(#fe-frostCore)" filter="url(#fe-glowStrong)" className="anim-pulse" style={{ animationDuration: '3s' }} />

          {/* ========================================== */}
          {/* INTERNAL ELEMENTS: RAGNAROK & CHAINS         */}
          {/* ========================================== */}
          <g clipPath="url(#fe-clip)">
            
            {/* The Jaw of the Wolf (Massive interlocking fangs rotating inward) */}
            <g className="anim-spin" style={{ animationDuration: '30s', transformOrigin: '250px 250px' }}>
               {[0, 60, 120, 180, 240, 300].map(deg => (
                 <use href="#fe-iceFang" transform={`rotate(${deg} 250 250)`} key={`fang-top-${deg}`} filter="drop-shadow(0 0 10px rgba(56, 189, 248, 0.5))" />
               ))}
            </g>

            <g className="anim-spin-rev" style={{ animationDuration: '40s', transformOrigin: '250px 250px' }}>
               {[30, 90, 150, 210, 270, 330].map(deg => (
                 <use href="#fe-iceFang" transform={`rotate(${deg} 250 250) scale(0.8) translate(60 60)`} key={`fang-bot-${deg}`} opacity="0.8" />
               ))}
            </g>

            {/* Broken bonds of Gleipnir tumbling in the void */}
            <g filter="url(#fe-glow)">
               <use href="#fe-brokenChain" x="180" y="160" transform="rotate(45 180 160)" className="anim-spin" style={{ animationDuration: '20s' }} />
               <use href="#fe-brokenChain" x="320" y="340" transform="rotate(-30 320 340)" className="anim-spin-rev" style={{ animationDuration: '35s' }} />
               <use href="#fe-brokenChain" x="350" y="150" transform="rotate(110 350 150)" className="anim-spin" style={{ animationDuration: '15s' }} />
               <use href="#fe-brokenChain" x="120" y="320" transform="rotate(-60 120 320)" className="anim-spin-rev" style={{ animationDuration: '25s' }} />
            </g>

            {/* Frozen Ash / Shards of reality falling */}
            <g fill="#FFFFFF" filter="url(#fe-glowStrong)">
              <polygon points="250,380 255,385 245,385" style={{animation: 'floatUp 2.5s ease-in infinite'}} fill="#38BDF8" />
              <polygon points="280,320 286,326 274,326" style={{animation: 'floatUp 1.5s ease-in infinite 0.5s'}} />
              <polygon points="180,300 185,305 175,305" style={{animation: 'floatUp 3s ease-in infinite 1s'}} fill="#38BDF8" transform="rotate(45 180 300)" />
              <polygon points="340,280 344,284 336,284" style={{animation: 'floatUp 2s ease-in infinite 0.2s'}} />
            </g>

          </g>

          {/* ========================================== */}
          {/* THE GLACIAL SHATTER BORDERS                  */}
          {/* ========================================== */}

          {/* Black Void Backing */}
          <circle cx="250" cy="250" r="242" fill="none" stroke="#020617" strokeWidth="6" opacity="0.9" />

          {/* Frozen Runic Restraint Collar */}
          <circle cx="250" cy="250" r="226" fill="none" stroke="url(#fe-gleipnir)" strokeWidth="24" filter="drop-shadow(0 0 15px rgba(56, 189, 248, 0.4))" />
          
          {/* Slashed edge bindings representing his struggle */}
          <circle cx="250" cy="250" r="226" fill="none" stroke="#000000" strokeWidth="2" strokeDasharray="10 50 200 15" opacity="0.8" />
          
          {/* Frost cracks spiderwebbing across the ring */}
          <circle cx="250" cy="250" r="218" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="2 150 10 30 50 90" filter="url(#fe-glow)" opacity="0.9" />

          {/* Massive Jagged Frozen Spikes violently piercing the collar outward */}
          <g filter="drop-shadow(0 4px 6px rgba(0,0,0,0.8))">
            {[15, 75, 135, 195, 255, 315].map((deg) => (
              <g transform={`rotate(${deg} 250 250)`} key={`spike-${deg}`}>
                 <polygon points="250,-10 260,18 240,18" fill="url(#fe-iceIron)" stroke="#FFFFFF" strokeWidth="1" filter="url(#fe-glow)" />
                 {/* Internal cold fire burning in the spike */}
                 <circle cx="250" cy="18" r="3" fill="#38BDF8" filter="url(#fe-glowStrong)" className="anim-flicker" />
              </g>
            ))}
          </g>

        </svg>
      </div>

      <div className="emblem-info">
        <span className="emblem-name">Fenrir</span>
        <span className="emblem-role">Ragnarok & Ice</span>
      </div>
    </div>
  );
}
