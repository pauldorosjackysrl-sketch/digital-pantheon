# Shader Components Usage Example

## Integration into Welcome Screen

### 1. Import the components

```tsx
import { AnimatedShaderHero } from '@/components/ui/animated-shader-hero';
import { ShaderLines } from '@/components/ui/shader-lines';
```

### 2. Full Welcome Screen Example

```tsx
'use client';

import { AnimatedShaderHero } from '@/components/ui/animated-shader-hero';
import { ShaderLines } from '@/components/ui/shader-lines';

export default function WelcomePage() {
  return (
    <main className="min-h-screen bg-[#0D0D12]">
      {/* Hero Section with Animated Shader Background */}
      <AnimatedShaderHero
        trustBadge="Trusted by 10,000+ users"
        headline="Welcome to Pantheon"
        subtitle="Experience the power of next-generation web applications with our premium platform. Built for performance, designed for excellence."
        buttons={{
          primary: {
            label: 'Get Started',
            href: '/signup',
          },
          secondary: {
            label: 'Learn More',
            href: '/about',
          },
        }}
      />

      {/* Features Section with Shader Lines Background */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8">
        {/* Shader Lines Background */}
        <div className="absolute inset-0 opacity-30">
          <ShaderLines
            lineCount={30}
            color="#D4AF37"
            speed={0.8}
          />
        </div>
        
        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#F8F6F0] mb-4">
              Powerful Features
            </h2>
            <p className="text-[#8A8A9A] text-lg max-w-2xl mx-auto">
              Everything you need to build amazing applications
            </p>
          </div>
          
          {/* Feature cards would go here */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature Card 1 */}
            <div className="p-6 rounded-xl bg-[#1a1a24] border border-[#4A4A5A]/50">
              <h3 className="text-xl font-semibold text-[#D4AF37] mb-2">
                Lightning Fast
              </h3>
              <p className="text-[#8A8A9A]">
                Optimized for speed and performance
              </p>
            </div>
            
            {/* Feature Card 2 */}
            <div className="p-6 rounded-xl bg-[#1a1a24] border border-[#4A4A5A]/50">
              <h3 className="text-xl font-semibold text-[#D4AF37] mb-2">
                Secure by Default
              </h3>
              <p className="text-[#8A8A9A]">
                Enterprise-grade security built-in
              </p>
            </div>
            
            {/* Feature Card 3 */}
            <div className="p-6 rounded-xl bg-[#1a1a24] border border-[#4A4A5A]/50">
              <h3 className="text-xl font-semibold text-[#D4AF37] mb-2">
                Easy Integration
              </h3>
              <p className="text-[#8A8A9A]">
                Works with your existing stack
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
```

### 3. Component Props Reference

#### AnimatedShaderHero

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `trustBadge` | `string` | `'Trusted by 10,000+ users'` | Text displayed in the trust badge |
| `headline` | `string` | required | Main headline text (supports highlighting words like "Pantheon", "Gold", "Premium") |
| `subtitle` | `string` | required | Subtitle/description text |
| `buttons` | `object` | `undefined` | Primary and secondary button configuration |

#### ShaderLines

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | `''` | Additional CSS classes |
| `lineCount` | `number` | `50` | Number of animated lines |
| `color` | `string` | `'#D4AF37'` | Line color (hex) |
| `speed` | `number` | `1` | Animation speed multiplier |

### 4. Styling Notes

- Both components use the project's gold/orange color scheme (`#D4AF37`, `#B8860B`)
- The dark background (`#0D0D12`) is used consistently
- Components are fully responsive and work on all screen sizes
- WebGL shaders gracefully fall back to CSS gradients if WebGL is not supported

### 5. Performance Considerations

- `AnimatedShaderHero` uses a single WebGL canvas with optimized shaders
- `ShaderLines` loads Three.js from CDN only when needed
- Both components clean up resources on unmount
- Use `lineCount` prop to control performance vs visual quality trade-off
