# Agent Training Guide: Key Patterns from Template Catalog

*Essential patterns and best practices extracted from high-quality templates for agent learning and implementation.*

---

## Table of Contents

1. [Project Structure Patterns](#1-project-structure-patterns)
2. [Authentication & Security](#2-authentication--security)
3. [Database & ORM Patterns](#3-database--orm-patterns)
4. [Testing Patterns](#4-testing-patterns)
5. [API Design Patterns](#5-api-design-patterns)
6. [UI/Component Patterns](#6-uicomponent-patterns)
7. [Deployment & DevOps](#7-deployment--devops)
8. [State Management](#8-state-management)
9. [Performance Patterns](#9-performance-patterns)
10. [Common Anti-Patterns to Avoid](#10-common-anti-patterns-to-avoid)

---

## 1. Project Structure Patterns

### 1.1 Feature-Based Organization
**From:** `kriasoft/react-starter-kit`, `ixartz/Next-js-Boilerplate`

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Route groups
│   ├── api/               # API routes
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Shared components
│   ├── ui/               # Base UI components
│   └── layout/           # Layout components
├── features/             # Feature-based modules
│   ├── auth/
│   │   ├── components/   # Auth-specific components
│   │   ├── hooks/        # Auth hooks
│   │   ├── types/        # Auth types
│   │   └── utils/        # Auth utilities
│   └── dashboard/
├── lib/                  # Third-party lib configs
├── hooks/                # Global hooks
├── types/                # Global types
└── utils/                # Utilities
```

**Key Takeaway:** Organize by feature, not by type. Keep related files together.

### 1.2 Monorepo Structure
**From:** `kriasoft/react-starter-kit`

```
project/
├── apps/
│   ├── web/              # Next.js app
│   └── api/              # Backend API
├── packages/
│   ├── ui/               # Shared UI components
│   ├── config/           # Shared configs
│   └── types/            # Shared types
└── tooling/
    ├── eslint/           # ESLint config package
    └── typescript/       # TS config package
```

### 1.3 Clean Architecture (Backend)
**From:** `zhanymkanov/fastapi_production_template`

```
app/
├── api/                  # API layer (routes, deps)
├── core/                 # Core config, security
├── models/               # Database models
├── schemas/              # Pydantic schemas
├── services/             # Business logic
├── crud/                 # CRUD operations
├── db/                   # Database config
└── utils/                # Utilities
```

---

## 2. Authentication & Security

### 2.1 Next.js Auth Patterns
**From:** `clerk/nextjs-auth-starter-template`, `imbhargav5/nextbase-nextjs-supabase-starter`

```typescript
// Middleware pattern for auth
// middleware.ts
import { authMiddleware } from "@clerk/nextjs";

export default authMiddleware({
  publicRoutes: ["/", "/pricing", "/sign-in", "/sign-up"],
  ignoredRoutes: ["/api/webhook"],
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
```

### 2.2 Supabase RLS Policies
**From:** `imbhargav5/nextbase-nextjs-supabase-starter`

```sql
-- Row Level Security pattern
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can only read their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can only update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);
```

### 2.3 Environment Variable Security
**From:** `ixartz/Next-js-Boilerplate`

```typescript
// lib/env.ts - Validated env vars
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  DATABASE_URL: z.string(),
  // Only server-side vars (no NEXT_PUBLIC_ prefix)
  STRIPE_SECRET_KEY: z.string(),
  OPENAI_API_KEY: z.string(),
});

export const env = envSchema.parse(process.env);
```

**Key Rules:**
- Never commit `.env` files
- Use Zod for env validation
- Prefix public vars with `NEXT_PUBLIC_`
- Keep secrets server-side only

---

## 3. Database & ORM Patterns

### 3.1 Prisma Schema Patterns
**From:** `w3tecch/express-typescript-boilerplate`, `mehrabmp/kara-shop`

```prisma
// schema.prisma - Naming conventions
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  role      Role     @default(USER)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  posts     Post[]
  profile   Profile?
  
  @@map("users")
}

model Post {
  id          String   @id @default(cuid())
  title       String
  content     String?
  published   Boolean  @default(false)
  authorId    String   @map("author_id")
  author      User     @relation(fields: [authorId], references: [id])
  
  @@map("posts")
}

enum Role {
  USER
  ADMIN
}
```

### 3.2 Database Connection Pattern
**From:** `zhanymkanov/fastapi_production_template`

```python
# db/session.py
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,  # Verify connections before use
    pool_size=10,
    max_overflow=20,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Dependency for FastAPI
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

### 3.3 Repository Pattern
**From:** Multiple templates

```typescript
// features/posts/repository.ts
import { prisma } from "@/lib/db";

export const PostRepository = {
  async findById(id: string) {
    return prisma.post.findUnique({
      where: { id },
      include: { author: true },
    });
  },
  
  async findMany(params: { take?: number; skip?: number }) {
    return prisma.post.findMany({
      take: params.take,
      skip: params.skip,
      orderBy: { createdAt: "desc" },
    });
  },
  
  async create(data: CreatePostInput) {
    return prisma.post.create({ data });
  },
};
```

---

## 4. Testing Patterns

### 4.1 Test File Organization
**From:** `ixartz/Next-js-Boilerplate`, `douglas-henrique/nextjs-complete-boilerplate`

```
project/
├── src/
│   └── components/
│       └── Button/
│           ├── Button.tsx
│           ├── Button.test.tsx      # Co-located test
│           └── Button.stories.tsx   # Storybook
├── tests/
│   ├── unit/                        # Unit tests
│   ├── integration/                 # Integration tests
│   └── e2e/                         # E2E tests (Playwright)
└── vitest.config.ts
```

### 4.2 Component Testing Pattern
**From:** `emanuelefavero/next-jest-testing-library`

```typescript
// components/Button/Button.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { Button } from "./Button";

describe("Button", () => {
  it("renders with correct text", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText("Click me")).toBeInTheDocument();
  });
  
  it("handles click events", () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByText("Click me"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
  
  it("is disabled when loading", () => {
    render(<Button isLoading>Loading</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
```

### 4.3 API Testing Pattern
**From:** `zhanymkanov/fastapi_production_template`

```python
# tests/test_users.py
import pytest
from fastapi.testclient import TestClient

@pytest.fixture
def client():
    from app.main import app
    return TestClient(app)

def test_create_user(client):
    response = client.post("/api/users", json={
        "email": "test@example.com",
        "password": "secure123"
    })
    assert response.status_code == 201
    assert response.json()["email"] == "test@example.com"
    # Never return password in response
    assert "password" not in response.json()
```

### 4.4 Playwright E2E Pattern
**From:** `ixartz/Next-js-Boilerplate`

```typescript
// e2e/auth.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test("user can sign in", async ({ page }) => {
    await page.goto("/sign-in");
    await page.fill('[name="email"]', "test@example.com");
    await page.fill('[name="password"]', "password123");
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL("/dashboard");
    await expect(page.locator("h1")).toContainText("Dashboard");
  });
  
  test("protected routes redirect to login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL("/sign-in?callbackUrl=/dashboard");
  });
});
```

---

## 5. API Design Patterns

### 5.1 RESTful API Structure
**From:** `w3tecch/express-typescript-boilerplate`

```typescript
// routes/users.routes.ts
import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { validate } from "../middleware/validate";
import { createUserSchema, updateUserSchema } from "../schemas/user.schema";

const router = Router();

router.get("/", UserController.findAll);
router.get("/:id", UserController.findOne);
router.post("/", validate(createUserSchema), UserController.create);
router.patch("/:id", validate(updateUserSchema), UserController.update);
router.delete("/:id", UserController.remove);

export default router;
```

### 5.2 tRPC Pattern (Type-Safe APIs)
**From:** `mehrabmp/kara-shop`

```typescript
// server/trpc.ts
import { initTRPC } from "@trpc/server";
import { z } from "zod";

const t = initTRPC.create();

export const router = t.router;
export const publicProcedure = t.procedure;

// Protected procedure with auth
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new Error("Unauthorized");
  }
  return next({ ctx: { ...ctx, user: ctx.session.user } });
});

// Example router
export const appRouter = router({
  post: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().default(10) }))
      .query(async ({ input, ctx }) => {
        return ctx.db.post.findMany({ take: input.limit });
      }),
    
    create: protectedProcedure
      .input(z.object({ title: z.string(), content: z.string() }))
      .mutation(async ({ input, ctx }) => {
        return ctx.db.post.create({
          data: { ...input, authorId: ctx.user.id },
        });
      }),
  }),
});
```

### 5.3 Error Handling Pattern
**From:** `zhanymkanov/fastapi_production_template`

```python
# core/exceptions.py
from fastapi import HTTPException, status

class BaseAPIException(HTTPException):
    def __init__(self, detail: str, status_code: int = 500):
        super().__init__(status_code=status_code, detail=detail)

class NotFoundException(BaseAPIException):
    def __init__(self, resource: str = "Resource"):
        super().__init__(
            detail=f"{resource} not found",
            status_code=status.HTTP_404_NOT_FOUND
        )

class ValidationException(BaseAPIException):
    def __init__(self, detail: str):
        super().__init__(
            detail=detail,
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY
        )
```

---

## 6. UI/Component Patterns

### 6.1 Compound Component Pattern
**From:** `akveo/kittenTricks`

```tsx
// components/Dropdown/Dropdown.tsx
import { createContext, useContext, useState } from "react";

const DropdownContext = createContext(null);

export function Dropdown({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <DropdownContext.Provider value={{ isOpen, setIsOpen }}>
      <div className="dropdown">{children}</div>
    </DropdownContext.Provider>
  );
}

Dropdown.Trigger = function Trigger({ children }) {
  const { setIsOpen } = useContext(DropdownContext);
  return <button onClick={() => setIsOpen((v) => !v)}>{children}</button>;
};

Dropdown.Menu = function Menu({ children }) {
  const { isOpen } = useContext(DropdownContext);
  return isOpen ? <div className="dropdown-menu">{children}</div> : null;
};

// Usage
<Dropdown>
  <Dropdown.Trigger>Open</Dropdown.Trigger>
  <Dropdown.Menu>
    <a href="/profile">Profile</a>
    <a href="/settings">Settings</a>
  </Dropdown.Menu>
</Dropdown>;
```

### 6.2 Headless UI Pattern (with Shadcn)
**From:** `horizon-ui/shadcn-nextjs-boilerplate`

```tsx
// components/ui/button.tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent",
        ghost: "hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

### 6.3 Custom Hook Pattern
**From:** `imbhargav5/nextbase-nextjs-supabase-starter`

```tsx
// hooks/use-auth.ts
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signOut = () => supabase.auth.signOut();

  return { user, loading, signIn, signOut };
}
```

---

## 7. Deployment & DevOps

### 7.1 Docker Pattern
**From:** `sidhantpanda/docker-express-typescript-boilerplate`

```dockerfile
# Dockerfile (Multi-stage)
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

### 7.2 GitHub Actions Pattern
**From:** Multiple templates

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run type-check

      - name: Test
        run: npm run test:ci

      - name: Build
        run: npm run build
```

### 7.3 Environment Configuration
**From:** `ixartz/Next-js-Boilerplate`

```typescript
// lib/config.ts
const config = {
  development: {
    apiUrl: "http://localhost:3000/api",
    authDomain: "localhost",
  },
  production: {
    apiUrl: process.env.NEXT_PUBLIC_API_URL,
    authDomain: process.env.NEXT_PUBLIC_AUTH_DOMAIN,
  },
  test: {
    apiUrl: "http://localhost:3001/api",
    authDomain: "localhost",
  },
} as const;

export const currentConfig = config[process.env.NODE_ENV ?? "development"];
```

---

## 8. State Management

### 8.1 Zustand Pattern
**From:** `bryanjenningz/react-duolingo`

```typescript
// store/use-lesson-store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface LessonState {
  currentLesson: string | null;
  progress: Record<string, number>;
  setCurrentLesson: (id: string) => void;
  updateProgress: (lessonId: string, progress: number) => void;
}

export const useLessonStore = create<LessonState>()(
  persist(
    (set) => ({
      currentLesson: null,
      progress: {},
      setCurrentLesson: (id) => set({ currentLesson: id }),
      updateProgress: (lessonId, progress) =>
        set((state) => ({
          progress: { ...state.progress, [lessonId]: progress },
        })),
    }),
    { name: "lesson-storage" }
  )
);
```

### 8.2 React Query (TanStack Query) Pattern
**From:** `imbhargav5/nextbase-nextjs-supabase-starter`

```typescript
// hooks/use-posts.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const POSTS_KEY = "posts";

export function usePosts() {
  return useQuery({
    queryKey: [POSTS_KEY],
    queryFn: async () => {
      const { data, error } = await supabase.from("posts").select("*");
      if (error) throw error;
      return data;
    },
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newPost: CreatePostInput) => {
      const { data, error } = await supabase
        .from("posts")
        .insert(newPost)
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [POSTS_KEY] });
    },
  });
}
```

---

## 9. Performance Patterns

### 9.1 Next.js Image Optimization
**From:** `ixartz/Next-js-Boilerplate`

```tsx
// components/OptimizedImage.tsx
import Image from "next/image";

export function OptimizedImage({ src, alt, ...props }) {
  return (
    <Image
      src={src}
      alt={alt}
      loading="lazy"
      placeholder="blur"
      blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRg..."
      {...props}
    />
  );
}
```

### 9.2 Code Splitting Pattern
**From:** `bodyno/react-starter-kit`

```tsx
// routes/index.tsx
import { lazy, Suspense } from "react";

const Dashboard = lazy(() => import("./Dashboard"));
const Settings = lazy(() => import("./Settings"));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Suspense>
  );
}
```

### 9.3 Memoization Pattern
**From:** `diegohaz/arc`

```tsx
// components/ExpensiveList.tsx
import { memo, useMemo } from "react";

interface Item {
  id: string;
  name: string;
  value: number;
}

const ListItem = memo(function ListItem({ item }: { item: Item }) {
  return <li>{item.name}: {item.value}</li>;
});

export function ExpensiveList({ items, filter }: { items: Item[]; filter: string }) {
  const filteredItems = useMemo(() => {
    return items.filter((item) =>
      item.name.toLowerCase().includes(filter.toLowerCase())
    );
  }, [items, filter]);

  return (
    <ul>
      {filteredItems.map((item) => (
        <ListItem key={item.id} item={item} />
      ))}
    </ul>
  );
}
```

---

## 10. Common Anti-Patterns to Avoid

### ❌ Don't: Put Secrets in Client-Side Code
```typescript
// BAD - Secret is exposed to client
const apiKey = process.env.OPENAI_API_KEY; // Without NEXT_PUBLIC_ prefix

// GOOD - Only server-side
// In API route or server component
const apiKey = process.env.OPENAI_API_KEY;
```

### ❌ Don't: Skip Error Handling
```typescript
// BAD - Silent failures
const data = await fetch("/api/users").then((r) => r.json());

// GOOD - Proper error handling
try {
  const response = await fetch("/api/users");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
} catch (error) {
  console.error("Failed to fetch users:", error);
  // Show user-friendly error
}
```

### ❌ Don't: Ignore TypeScript
```typescript
// BAD - Using any
function processData(data: any) {
  return data.value;
}

// GOOD - Proper typing
interface Data {
  value: number;
  label: string;
}

function processData(data: Data): number {
  return data.value;
}
```

### ❌ Don't: Skip Loading States
```tsx
// BAD - No loading state
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  useEffect(() => {
    fetchUser(userId).then(setUser);
  }, [userId]);
  return <div>{user.name}</div>; // Crashes if null
}

// GOOD - Handle all states
function UserProfile({ userId }) {
  const { data: user, isLoading, error } = useUser(userId);
  
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!user) return <NotFound />;
  
  return <div>{user.name}</div>;
}
```

---

## Summary: Quick Reference Card

| Pattern | When to Use | Example Repo |
|---------|-------------|--------------|
| Feature-based structure | Medium+ projects | `ixartz/Next-js-Boilerplate` |
| Monorepo | Multiple apps/packages | `kriasoft/react-starter-kit` |
| Supabase + RLS | PostgreSQL projects | `imbhargav5/nextbase` |
| Clerk Auth | Enterprise auth | `clerk/nextjs-auth-starter` |
| tRPC | Type-safe APIs | `mehrabmp/kara-shop` |
| Prisma ORM | SQL databases | `w3tecch/express-typescript` |
| Zustand | Simple state | `bryanjenningz/react-duolingo` |
| React Query | Server state | `imbhargav5/nextbase` |
| Feature folders | Organized code | `kriasoft/react-starter-kit` |
| Repository pattern | Complex data | `zhanymkanov/fastapi` |

---

## Learning Path Recommendations

### For Beginners:
1. Start with `ixartz/Next-JS-Landing-Page-Starter-Template`
2. Study `emanuelefavero/next-jest-testing-library` for testing
3. Review `douglas-henrique/nextjs-complete-boilerplate` for structure

### For Intermediate:
1. Analyze `imbhargav5/nextbase-nextjs-supabase-starter` for full-stack patterns
2. Study `zhanymkanov/fastapi_production_template` for backend patterns
3. Review `mehrabmp/kara-shop` for T3 stack patterns

### For Advanced:
1. Deep dive into `kriasoft/react-starter-kit` for monorepo patterns
2. Study `w3tecch/express-typescript-boilerplate` for API architecture
3. Review `akveo/kittenTricks` for mobile patterns

---

*This guide was compiled by 📚 Thoth — Documentation Agent of the OpenClaw Pantheon*
