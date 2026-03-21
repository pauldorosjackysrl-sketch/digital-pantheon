#!/usr/bin/env python3
"""
Generate Pantheon avatars with retry logic for rate limiting.
"""
import subprocess
import time
import sys
from pathlib import Path

# Avatar configurations
AVATARS = [
    {
        "name": "zeus",
        "prompt": "3D stylized character portrait of Zeus, Greek god of thunder, electric purple #8B5CF6 color theme, lightning bolts, CEO energy, confident pose, powerful leader, Hades game aesthetic, vibrant colors, bold outlines, dramatic lighting, high quality render, square portrait format"
    },
    {
        "name": "athena", 
        "prompt": "3D stylized character portrait of Athena, Greek goddess of wisdom, teal #14B8A6 color theme, owl companion, strategic pose, wise and thoughtful expression, Hades game aesthetic, vibrant colors, bold outlines, dramatic lighting, high quality render, square portrait format"
    },
    {
        "name": "hermes",
        "prompt": "3D stylized character portrait of Hermes, Greek god of speed, cyan #22D3EE and orange accents, winged sandals, dynamic running pose, messenger energy, Hades game aesthetic, vibrant colors, bold outlines, dramatic lighting, high quality render, square portrait format"
    },
    {
        "name": "hephaestus",
        "prompt": "3D stylized character portrait of Hephaestus, Greek god of the forge, forge red #DC2626 color theme, blacksmith hammer, maker energy, sturdy muscular build, Hades game aesthetic, vibrant colors, bold outlines, dramatic lighting, high quality render, square portrait format"
    },
    {
        "name": "aphrodite",
        "prompt": "3D stylized character portrait of Aphrodite, Greek goddess of beauty, rose pink #EC4899 color theme, dove companion, elegant graceful pose, beautiful and serene, Hades game aesthetic, vibrant colors, bold outlines, dramatic lighting, high quality render, square portrait format"
    },
    {
        "name": "apollo",
        "prompt": "3D stylized character portrait of Apollo, Greek god of the sun and arts, solar gold #FCD34D color theme, golden lyre, artistic pose, radiant and creative, Hades game aesthetic, vibrant colors, bold outlines, dramatic lighting, high quality render, square portrait format"
    },
    {
        "name": "ares",
        "prompt": "3D stylized character portrait of Ares, Greek god of war, blood red #DC2626 color theme, warrior helmet, fierce battle-ready pose, aggressive warrior energy, Hades game aesthetic, vibrant colors, bold outlines, dramatic lighting, high quality render, square portrait format"
    },
    {
        "name": "poseidon",
        "prompt": "3D stylized character portrait of Poseidon, Greek god of the sea, ocean blue #0EA5E9 color theme, trident weapon, commanding oceanic pose, powerful sea deity, Hades game aesthetic, vibrant colors, bold outlines, dramatic lighting, high quality render, square portrait format"
    },
    {
        "name": "hades",
        "prompt": "3D stylized character portrait of Hades, Greek god of the underworld, royal purple #581C87 color theme, bident weapon, mysterious dark pose, underworld ruler energy, Hades game aesthetic, vibrant colors, bold outlines, dramatic lighting, high quality render, square portrait format"
    },
    {
        "name": "demeter",
        "prompt": "3D stylized character portrait of Demeter, Greek goddess of harvest, harvest green #84CC16 color theme, wheat stalks, nurturing earth mother pose, agricultural deity, Hades game aesthetic, vibrant colors, bold outlines, dramatic lighting, high quality render, square portrait format"
    }
]

OUTPUT_DIR = Path("/data/repos/pantheon/assets/avatars")
SCRIPT_PATH = Path.home() / ".npm-global/lib/node_modules/openclaw/skills/nano-banana-pro/scripts/generate_image.py"

def generate_avatar(avatar_config, max_retries=10):
    """Generate a single avatar with retry logic."""
    name = avatar_config["name"]
    prompt = avatar_config["prompt"]
    output_file = OUTPUT_DIR / f"{name}.png"
    
    print(f"\n🎨 Generating {name.upper()} avatar...")
    
    for attempt in range(max_retries):
        try:
            result = subprocess.run(
                [
                    "uv", "run", str(SCRIPT_PATH),
                    "--prompt", prompt,
                    "--filename", str(output_file),
                    "--resolution", "1K",
                    "--aspect-ratio", "1:1"
                ],
                capture_output=True,
                text=True,
                timeout=180
            )
            
            if result.returncode == 0:
                print(f"  ✅ {name.upper()} generated successfully!")
                return True
            else:
                # Check if it's a rate limit error
                if "429" in result.stderr or "RESOURCE_EXHAUSTED" in result.stderr:
                    # Extract retry delay if present
                    retry_delay = 60  # default 1 minute
                    if "retry in" in result.stderr.lower():
                        import re
                        match = re.search(r'retry in ([\d.]+)s', result.stderr.lower())
                        if match:
                            retry_delay = int(float(match.group(1))) + 5
                    
                    wait_time = min(retry_delay * (attempt + 1), 300)  # Max 5 minutes
                    print(f"  ⏳ Rate limited. Waiting {wait_time}s before retry {attempt + 1}/{max_retries}...")
                    time.sleep(wait_time)
                else:
                    print(f"  ❌ Error: {result.stderr[:200]}")
                    return False
                    
        except subprocess.TimeoutExpired:
            print(f"  ⏱️ Timeout on attempt {attempt + 1}")
            time.sleep(30)
        except Exception as e:
            print(f"  ❌ Exception: {e}")
            time.sleep(30)
    
    print(f"  ❌ Failed to generate {name} after {max_retries} attempts")
    return False

def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    
    print("=" * 60)
    print("🎭 DIGITAL PANTHEON AVATAR GENERATOR")
    print("=" * 60)
    print(f"Output directory: {OUTPUT_DIR}")
    print(f"Total avatars to generate: {len(AVATARS)}")
    
    success_count = 0
    failed = []
    
    for avatar in AVATARS:
        if generate_avatar(avatar):
            success_count += 1
        else:
            failed.append(avatar["name"])
        
        # Add delay between avatars to avoid rate limits
        if avatar != AVATARS[-1]:
            time.sleep(10)
    
    print("\n" + "=" * 60)
    print("📊 GENERATION COMPLETE")
    print("=" * 60)
    print(f"✅ Successfully generated: {success_count}/{len(AVATARS)}")
    
    if failed:
        print(f"❌ Failed: {', '.join(failed)}")
        return 1
    else:
        print("🎉 All avatars generated successfully!")
        return 0

if __name__ == "__main__":
    sys.exit(main())
