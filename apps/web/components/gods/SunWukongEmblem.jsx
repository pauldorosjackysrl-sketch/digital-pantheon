export default function SunWukongEmblem() {
  return (
    <div className="emblem-card card-sunwukong">
      <div className="avatar-container sunwukong" title="Sun Wukong - The Monkey King">
        <svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
          <defs>
            {/* 1. Fire & Crimson Combat Background */}
            <radialGradient id="sw-bgGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#DC2626" /> {/* Blood Red */}
              <stop offset="40%" stopColor="#991B1B" /> {/* Deep Crimson */}
              <stop offset="70%" stopColor="#450A0A" /> {/* Heavy Shadow */}
              <stop offset="100%" stopColor="#0B0000" />
            </radialGradient>

            {/* Glowing Golden Core (72 Transformations) */}
            <radialGradient id="sw-combatCore" cx="50%" cy="50%" r="40%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="25%" stopColor="#FACC15" stopOpacity="0.8" />
              <stop offset="60%" stopColor="#EA580C" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#450A0A" stopOpacity="0" />
            </radialGradient>

            {/* 2. Ruyi Jingu Bang (Golden Hooped Staff) Materials */}
            {/* Bright Gold */}
            <linearGradient id="sw-staffGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="40%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
            
            {/* Staff Iron/Black */}
            <linearGradient id="sw-staffIron" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3F3F46" />
              <stop offset="50%" stopColor="#18181B" />
              <stop offset="100%" stopColor="#000000" />
            </linearGradient>

            {/* 3. Mystical Filters */}
            <filter id="sw-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="sw-glowStrong" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feComponentTransfer in="blur" result="glow1">
                <feFuncA type="linear" slope="3" />
              </feComponentTransfer>
              <feMerge>
                <feMergeNode in="glow1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Cloud/Smoke Illusion Distortion */}
            <filter id="sw-cloudIllusion" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="10" xChannelSelector="R" yChannelSelector="G" />
            </filter>

            <clipPath id="sw-clip">
              <circle cx="250" cy="250" r="230" />
            </clipPath>

            {/* Golden Staff Graphic */}
            <g id="sw-pole">
              <rect x="245" y="0" width="10" height="500" fill="url(#sw-staffIron)" />
              {/* Golden Hoops on the ends */}
              <rect x="240" y="20" width="20" height="60" fill="url(#sw-staffGold)" />
              <rect x="240" y="420" width="20" height="60" fill="url(#sw-staffGold)" />
              {/* Sub-hoops */}
              <rect x="243" y="100" width="14" height="10" fill="url(#sw-staffGold)" />
              <rect x="243" y="390" width="14" height="10" fill="url(#sw-staffGold)" />
            </g>
          </defs>

          {/* ========================================== */}
          {/* BASE SHIELD & COMBAT CORE                  */}
          {/* ========================================== */}
          <circle cx="250" cy="250" r="235" fill="url(#sw-bgGrad)" />
          
          {/* Fast erratic cloud walking distortion background layer */}
          <circle cx="250" cy="250" r="235" fill="#FACC15" opacity="0.15" filter="url(#sw-cloudIllusion)" className="anim-pulse" style={{ animationDuration: '3s' }} />
          
          {/* The Intense Battle Core */}
          <circle cx="250" cy="250" r="130" fill="url(#sw-combatCore)" filter="url(#sw-glowStrong)" className="anim-pulse" style={{ animationDuration: '1.5s' }} />

          {/* ========================================== */}
          {/* INTERNAL ELEMENTS: WEAPONS & ILLUSIONS     */}
          {/* ========================================== */}
          <g clipPath="url(#sw-clip)">
            
            {/* The Spinning Ruyi Jingu Bang (Golden Hooped Staff)
                Extremely fast blur rotation symbolizing his martial arts. 
            */}
            <g className="anim-spin" style={{ animationDuration: '1s' }} filter="url(#sw-glow)">
              <use href="#sw-pole" opacity="0.6" />
              <use href="#sw-pole" transform="rotate(90 250 250)" opacity="0.6" />
            </g>
            <g className="anim-spin-rev" style={{ animationDuration: '1.5s' }} filter="drop-shadow(0 0 5px black)">
              <use href="#sw-pole" transform="rotate(45 250 250)" opacity="0.9" />
              <use href="#sw-pole" transform="rotate(135 250 250)" opacity="0.9" />
            </g>

            {/* Geometric representation of the 72 transformations (Fractal rings fading out) */}
            <g opacity="0.8">
               <circle cx="250" cy="250" r="200" fill="none" stroke="#FACC15" strokeWidth="2" strokeDasharray="15 20" className="anim-spin" style={{ animationDuration: '5s' }} filter="url(#sw-glow)" />
               <circle cx="250" cy="250" r="170" fill="none" stroke="#DC2626" strokeWidth="4" strokeDasharray="10 40 50 10" className="anim-spin-rev" style={{ animationDuration: '10s' }} />
               {/* Innermost speed track */}
               <circle cx="250" cy="250" r="90" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="1 30" className="anim-spin" style={{ animationDuration: '0.8s' }} filter="url(#sw-glowStrong)" />
            </g>

            {/* Golden Sparks of Chaos */}
            <g fill="#FEF08A" filter="url(#sw-glowStrong)">
              <rect x="250" y="380" width="8" height="2" style={{animation: 'floatUp 2.5s ease-in infinite'}} fill="#FFFFFF" transform="rotate(45 250 380)" />
              <rect x="280" y="320" width="6" height="2" style={{animation: 'floatUp 1.5s ease-in infinite 0.5s'}} transform="rotate(-30 280 320)" />
              <rect x="180" y="300" width="8" height="3" style={{animation: 'floatUp 3s ease-in infinite 1s'}} fill="#F59E0B" transform="rotate(15 180 300)" />
              <rect x="340" y="280" width="4" height="2" style={{animation: 'floatUp 2s ease-in infinite 0.2s'}} />
            </g>

          </g>

          {/* ========================================== */}
          {/* THE GOLDEN DRAGON CROWN BORDERS              */}
          {/* ========================================== */}

          {/* Core Under-ring Shadow */}
          <circle cx="250" cy="250" r="242" fill="none" stroke="#450A0A" strokeWidth="6" opacity="0.8" />

          {/* Main Solid Gold & Iron Frame (Representing the staff locking the ocean) */}
          <circle cx="250" cy="250" r="230" fill="none" stroke="url(#sw-staffGold)" strokeWidth="18" filter="drop-shadow(0 0 10px rgba(234, 179, 8, 0.5))" />
          
          {/* Center Iron Groove inlay on the gold */}
          <circle cx="250" cy="250" r="230" fill="none" stroke="url(#sw-staffIron)" strokeWidth="6" opacity="0.9" />

          {/* Imperial Guardian Rivets / Cloud Motif Hooks around the rim */}
          <g filter="url(#sw-glow)">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <g transform={`rotate(${deg} 250 250)`} key={`cloud-${deg}`}>
                 <circle cx="250" cy="18" r="8" fill="url(#sw-staffGold)" stroke="#000" strokeWidth="2" />
                 {/* Internal glowing gem representing the fire eyes */}
                 <circle cx="250" cy="18" r="3" fill="#FFFFFF" filter="url(#sw-glowStrong)" className="anim-flicker" />
              </g>
            ))}
          </g>

        </svg>
      </div>

      <div className="emblem-info">
        <span className="emblem-name">Sun Wukong</span>
        <span className="emblem-role">Illusions & Combat</span>
      </div>
    </div>
  );
}
