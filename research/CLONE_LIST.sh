#!/bin/bash
# CLONE_LIST.sh - Script to clone all selected template repositories
# Generated: 2026-03-20
# Total Repositories: 58

set -e

# Base directory for cloning
BASE_DIR="${1:-./templates}"
mkdir -p "$BASE_DIR"

echo "=========================================="
echo "Template Repository Cloner"
echo "=========================================="
echo "Target directory: $BASE_DIR"
echo ""

# Category: Full-Stack Starters (Next.js + Database + Auth)
echo "📦 Cloning Full-Stack Starters..."
git clone git@github.com:ixartz/Next-js-Boilerplate.git "$BASE_DIR/fullstack/nextjs-boilerplate" 2>/dev/null || echo "  ⚠️  Skipped: nextjs-boilerplate (may already exist)"
git clone git@github.com:imbhargav5/nextbase-nextjs-supabase-starter.git "$BASE_DIR/fullstack/nextbase-supabase" 2>/dev/null || echo "  ⚠️  Skipped: nextbase-supabase (may already exist)"
git clone git@github.com:makerkit/nextjs-saas-starter-kit-lite.git "$BASE_DIR/fullstack/makerkit-saas" 2>/dev/null || echo "  ⚠️  Skipped: makerkit-saas (may already exist)"
git clone git@github.com:clerk/nextjs-auth-starter-template.git "$BASE_DIR/fullstack/clerk-auth" 2>/dev/null || echo "  ⚠️  Skipped: clerk-auth (may already exist)"
git clone git@github.com:mehrabmp/kara-shop.git "$BASE_DIR/fullstack/kara-shop-t3" 2>/dev/null || echo "  ⚠️  Skipped: kara-shop-t3 (may already exist)"
git clone git@github.com:laravel/react-starter-kit.git "$BASE_DIR/fullstack/laravel-react" 2>/dev/null || echo "  ⚠️  Skipped: laravel-react (may already exist)"
git clone git@github.com:michaelshimeles/react-starter-kit.git "$BASE_DIR/fullstack/modern-react" 2>/dev/null || echo "  ⚠️  Skipped: modern-react (may already exist)"
git clone git@github.com:akshat2602/django-nextjs-boilerplate.git "$BASE_DIR/fullstack/django-nextjs" 2>/dev/null || echo "  ⚠️  Skipped: django-nextjs (may already exist)"

# Category: Mobile App Templates
echo "📱 Cloning Mobile App Templates..."
git clone git@github.com:akveo/kittenTricks.git "$BASE_DIR/mobile/kitten-tricks" 2>/dev/null || echo "  ⚠️  Skipped: kitten-tricks (may already exist)"
git clone git@github.com:mcnamee/react-native-starter-kit.git "$BASE_DIR/mobile/react-native-starter" 2>/dev/null || echo "  ⚠️  Skipped: react-native-starter (may already exist)"
git clone git@github.com:flatlogic/react-native-starter.git "$BASE_DIR/mobile/flatlogic-starter" 2>/dev/null || echo "  ⚠️  Skipped: flatlogic-starter (may already exist)"
git clone git@github.com:microsoft/TypeScript-React-Native-Starter.git "$BASE_DIR/mobile/ts-react-native" 2>/dev/null || echo "  ⚠️  Skipped: ts-react-native (may already exist)"
git clone git@github.com:start-react/native-starter-kit.git "$BASE_DIR/mobile/nativebase-starter" 2>/dev/null || echo "  ⚠️  Skipped: nativebase-starter (may already exist)"
git clone git@github.com:kanzitelli/rnn-starter.git "$BASE_DIR/mobile/rnn-starter" 2>/dev/null || echo "  ⚠️  Skipped: rnn-starter (may already exist)"
git clone git@github.com:ueno-llc/react-native-starter.git "$BASE_DIR/mobile/ueno-starter" 2>/dev/null || echo "  ⚠️  Skipped: ueno-starter (may already exist)"
git clone git@github.com:tamagui/starter-free.git "$BASE_DIR/mobile/tamagui-starter" 2>/dev/null || echo "  ⚠️  Skipped: tamagui-starter (may already exist)"

# Category: E-commerce Templates
echo "🛒 Cloning E-commerce Templates..."
git clone git@github.com:olafsulich/fullstack-nextjs-ecommerce.git "$BASE_DIR/ecommerce/fullstack-nextjs-ecommerce" 2>/dev/null || echo "  ⚠️  Skipped: fullstack-nextjs-ecommerce (may already exist)"
git clone git@github.com:NextMerce/nextjs-ecommerce-template.git "$BASE_DIR/ecommerce/nextmerce-template" 2>/dev/null || echo "  ⚠️  Skipped: nextmerce-template (may already exist)"
git clone git@github.com:Abdullah-moiz/nextjs-ecommerce.git "$BASE_DIR/ecommerce/abdullah-ecommerce" 2>/dev/null || echo "  ⚠️  Skipped: abdullah-ecommerce (may already exist)"
git clone git@github.com:kirill-zhirnov/boundless-nextjs-ecommerce-template.git "$BASE_DIR/ecommerce/boundless-ecommerce" 2>/dev/null || echo "  ⚠️  Skipped: boundless-ecommerce (may already exist)"
git clone git@github.com:Krycha94/fullstack-nextjs-ecommerce.git "$BASE_DIR/ecommerce/krycha-store" 2>/dev/null || echo "  ⚠️  Skipped: krycha-store (may already exist)"
git clone git@github.com:Kayange123/ecommerce-dashboard.git "$BASE_DIR/ecommerce/ecommerce-dashboard" 2>/dev/null || echo "  ⚠️  Skipped: ecommerce-dashboard (may already exist)"

# Category: Landing Page Templates
echo "🎨 Cloning Landing Page Templates..."
git clone git@github.com:ixartz/Next-JS-Landing-Page-Starter-Template.git "$BASE_DIR/landing/nextjs-landing-starter" 2>/dev/null || echo "  ⚠️  Skipped: nextjs-landing-starter (may already exist)"
git clone git@github.com:horizon-ui/shadcn-nextjs-boilerplate.git "$BASE_DIR/landing/horizon-ai-boilerplate" 2>/dev/null || echo "  ⚠️  Skipped: horizon-ai-boilerplate (may already exist)"
git clone git@github.com:CrystallizeAPI/crystallize-nextjs-boilerplate.git "$BASE_DIR/landing/crystallize-landing" 2>/dev/null || echo "  ⚠️  Skipped: crystallize-landing (may already exist)"
git clone git@github.com:hadrysm/nextjs-boilerplate.git "$BASE_DIR/landing/hadrysm-boilerplate" 2>/dev/null || echo "  ⚠️  Skipped: hadrysm-boilerplate (may already exist)"
git clone git@github.com:guillim/nextjs-boilerplate.git "$BASE_DIR/landing/guillim-boilerplate" 2>/dev/null || echo "  ⚠️  Skipped: guillim-boilerplate (may already exist)"

# Category: API & Backend Templates
echo "⚙️  Cloning API & Backend Templates..."
git clone git@github.com:zhanymkanov/fastapi_production_template.git "$BASE_DIR/backend/fastapi-production" 2>/dev/null || echo "  ⚠️  Skipped: fastapi-production (may already exist)"
git clone git@github.com:w3tecch/express-typescript-boilerplate.git "$BASE_DIR/backend/express-ts-w3tecch" 2>/dev/null || echo "  ⚠️  Skipped: express-ts-w3tecch (may already exist)"
git clone git@github.com:GeekyAnts/express-typescript.git "$BASE_DIR/backend/express-ts-geekyants" 2>/dev/null || echo "  ⚠️  Skipped: express-ts-geekyants (may already exist)"
git clone git@github.com:sidhantpanda/docker-express-typescript-boilerplate.git "$BASE_DIR/backend/docker-express-ts" 2>/dev/null || echo "  ⚠️  Skipped: docker-express-ts (may already exist)"
git clone git@github.com:antonio-lazaro/prisma-express-typescript-boilerplate.git "$BASE_DIR/backend/prisma-express-ts" 2>/dev/null || echo "  ⚠️  Skipped: prisma-express-ts (may already exist)"
git clone git@github.com:fastapi-mvc/fastapi-mvc.git "$BASE_DIR/backend/fastapi-mvc" 2>/dev/null || echo "  ⚠️  Skipped: fastapi-mvc (may already exist)"
git clone git@github.com:tmkontra/fastapi-fullstack-boilerplate.git "$BASE_DIR/backend/fastapi-fullstack" 2>/dev/null || echo "  ⚠️  Skipped: fastapi-fullstack (may already exist)"

# Category: QA Automation Repos
echo "🧪 Cloning QA Automation Repos..."
git clone git@github.com:kriasoft/react-starter-kit.git "$BASE_DIR/qa/react-starter-testing" 2>/dev/null || echo "  ⚠️  Skipped: react-starter-testing (may already exist)"
git clone git@github.com:douglas-henrique/nextjs-complete-boilerplate.git "$BASE_DIR/qa/nextjs-testing-boilerplate" 2>/dev/null || echo "  ⚠️  Skipped: nextjs-testing-boilerplate (may already exist)"
git clone git@github.com:emanuelefavero/next-jest-testing-library.git "$BASE_DIR/qa/next-jest-testing" 2>/dev/null || echo "  ⚠️  Skipped: next-jest-testing (may already exist)"
git clone git@github.com:johnajacob/nextjs-tailwindcss-storybook.git "$BASE_DIR/qa/nextjs-storybook-testing" 2>/dev/null || echo "  ⚠️  Skipped: nextjs-storybook-testing (may already exist)"
git clone git@github.com:MomenSherif/react-lib-boilerplate.git "$BASE_DIR/qa/react-lib-testing" 2>/dev/null || echo "  ⚠️  Skipped: react-lib-testing (may already exist)"

# Category: React Starters & Boilerplates
echo "⚛️  Cloning React Starters & Boilerplates..."
git clone git@github.com:postlight/headless-wp-starter.git "$BASE_DIR/react/headless-wp" 2>/dev/null || echo "  ⚠️  Skipped: headless-wp (may already exist)"
git clone git@github.com:ecronix/react-most-wanted.git "$BASE_DIR/react/react-most-wanted" 2>/dev/null || echo "  ⚠️  Skipped: react-most-wanted (may already exist)"
git clone git@github.com:diegohaz/arc.git "$BASE_DIR/react/arc-atomic" 2>/dev/null || echo "  ⚠️  Skipped: arc-atomic (may already exist)"
git clone git@github.com:bodyno/react-starter-kit.git "$BASE_DIR/react/bodyno-starter" 2>/dev/null || echo "  ⚠️  Skipped: bodyno-starter (may already exist)"

# Category: Admin Dashboard Templates
echo "📊 Cloning Admin Dashboard Templates..."
git clone git@github.com:TailAdmin/free-nextjs-admin-dashboard.git "$BASE_DIR/admin/tailadmin" 2>/dev/null || echo "  ⚠️  Skipped: tailadmin (may already exist)"
git clone git@github.com:Qualiora/shadboard.git "$BASE_DIR/admin/shadboard" 2>/dev/null || echo "  ⚠️  Skipped: shadboard (may already exist)"
git clone git@github.com:NextAdminHQ/nextjs-admin-dashboard.git "$BASE_DIR/admin/nexthadmin" 2>/dev/null || echo "  ⚠️  Skipped: nexthadmin (may already exist)"
git clone git@github.com:roketid/windmill-dashboard-nextjs-typescript.git "$BASE_DIR/admin/windmill" 2>/dev/null || echo "  ⚠️  Skipped: windmill (may already exist)"
git clone git@github.com:codescandy/dashui-free-nextjs-admin-template.git "$BASE_DIR/admin/dashui" 2>/dev/null || echo "  ⚠️  Skipped: dashui (may already exist)"

# Category: Specialized Starters
echo "🎯 Cloning Specialized Starters..."
git clone git@github.com:subhamBharadwaz/scribbly.git "$BASE_DIR/specialized/scribbly" 2>/dev/null || echo "  ⚠️  Skipped: scribbly (may already exist)"
git clone git@github.com:cameronking4/openai-realtime-api-nextjs.git "$BASE_DIR/specialized/openai-realtime" 2>/dev/null || echo "  ⚠️  Skipped: openai-realtime (may already exist)"
git clone git@github.com:sadmann7/diceui.git "$BASE_DIR/specialized/diceui" 2>/dev/null || echo "  ⚠️  Skipped: diceui (may already exist)"
git clone git@github.com:jnsahaj/tweakcn.git "$BASE_DIR/specialized/tweakcn" 2>/dev/null || echo "  ⚠️  Skipped: tweakcn (may already exist)"

echo ""
echo "=========================================="
echo "✅ Clone complete!"
echo "=========================================="
echo "All repositories cloned to: $BASE_DIR"
echo ""
echo "Directory structure:"
find "$BASE_DIR" -maxdepth 2 -type d | head -50
echo ""
echo "Next steps:"
echo "  1. Review TEMPLATE_CATALOG.md for details on each template"
echo "  2. Check individual README.md files for setup instructions"
echo "  3. Run 'npm install' or 'pnpm install' in each project"
echo "  4. Review AGENT_TRAINING.md for key patterns to learn"
