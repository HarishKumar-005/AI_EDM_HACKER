# Contributing to AI-EDM Hacker

Thank you for your interest in contributing to AI-EDM Hacker! This document provides guidelines and workflows for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Project Structure](#project-structure)

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Maintain a positive community environment

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git
- MongoDB Atlas account (free tier)
- Cloudinary account (free tier)
- Hugging Face API token
- Spleeter API endpoint

### Initial Setup

1. **Fork the repository**
   ```bash
   # Click "Fork" on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/AI_EDM_HACKER.git
   cd AI_EDM_HACKER
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your actual credentials
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Verify setup**
   - Visit http://localhost:3000
   - Test API endpoints work correctly

## Development Workflow

### Branch Strategy

- `main`: Production-ready code
- `develop`: Integration branch for features
- `feature/*`: New features
- `fix/*`: Bug fixes
- `docs/*`: Documentation updates

### Creating a Feature Branch

```bash
# Update your main branch
git checkout main
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name
```

### Making Changes

1. Make your changes in logical commits
2. Write meaningful commit messages
3. Test your changes thoroughly
4. Update documentation if needed

### Commit Message Format

Use conventional commits:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Build process or auxiliary tool changes

**Examples:**
```
feat(generate): add artist style dropdown component

Implemented dropdown with predefined templates for popular EDM artists
including Nucleya, Deadmau5, and Tiesto.

Closes #42
```

```
fix(api): correct rate limit reset calculation

Fixed off-by-one error in rate limiter that caused premature resets.
```

## Coding Standards

### TypeScript

- **Use TypeScript** for all new code
- **Define interfaces** for all data structures
- **Avoid `any` type** - use proper types or `unknown`
- **Use strict mode** - enabled in tsconfig.json

**Good:**
```typescript
interface GenerateRequest {
  prompt: string;
  bpm: number;
  energy: number;
}

function validateRequest(req: GenerateRequest): boolean {
  return req.prompt.length > 0 && req.bpm >= 60 && req.bpm <= 180;
}
```

**Bad:**
```typescript
function validateRequest(req: any) {
  return req.prompt.length > 0;
}
```

### React Components

- **Use functional components** with hooks
- **Prefer composition** over inheritance
- **Extract reusable logic** into custom hooks
- **Use TypeScript** for prop types

**Component Template:**
```typescript
interface MyComponentProps {
  title: string;
  onAction: () => void;
}

export function MyComponent({ title, onAction }: MyComponentProps) {
  const [state, setState] = useState<string>('');
  
  return (
    <div className="my-component">
      <h2>{title}</h2>
      <button onClick={onAction}>Action</button>
    </div>
  );
}
```

### Styling

- **Use Tailwind CSS** utility classes
- **Follow design system** colors and spacing
- **Create reusable classes** in globals.css for common patterns
- **Maintain responsiveness** with breakpoints

**Good:**
```tsx
<button className="neon-button px-6 py-3 rounded-lg hover:shadow-neon-cyan">
  Generate
</button>
```

### File Organization

```
components/
  ├── generate/          # Feature-specific components
  │   ├── PromptInput.tsx
  │   └── BPMSliders.tsx
  ├── shared/            # Reusable components
  │   └── AudioPlayer.tsx
  └── index.ts           # Export barrel file
```

### Naming Conventions

- **Components**: PascalCase (`AudioPlayer.tsx`)
- **Utilities**: camelCase (`rateLimiter.ts`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_FILE_SIZE`)
- **CSS Classes**: kebab-case (`neon-button`)

## Testing Guidelines

### Unit Tests

Write unit tests for:
- Utility functions
- React components (user interactions)
- Service layer functions
- API route handlers

**Example:**
```typescript
// components/generate/PromptInput.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { PromptInput } from './PromptInput';

describe('PromptInput', () => {
  it('renders with placeholder text', () => {
    render(<PromptInput value="" onChange={() => {}} />);
    expect(screen.getByPlaceholderText(/describe your edm style/i)).toBeInTheDocument();
  });

  it('shows character count', () => {
    render(<PromptInput value="test prompt" onChange={() => {}} />);
    expect(screen.getByText(/11 \/ 500/)).toBeInTheDocument();
  });

  it('calls onChange when text entered', () => {
    const onChange = jest.fn();
    render(<PromptInput value="" onChange={onChange} />);
    
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'new text' } });
    
    expect(onChange).toHaveBeenCalledWith('new text');
  });
});
```

### Integration Tests

Use Cypress for end-to-end tests:

```typescript
// cypress/e2e/generation.cy.ts
describe('Music Generation Flow', () => {
  it('generates beats from prompt', () => {
    cy.visit('/');
    cy.get('[data-testid="prompt-input"]').type('Uplifting trance');
    cy.get('[data-testid="bpm-slider"]').invoke('val', 138).trigger('change');
    cy.get('[data-testid="generate-button"]').click();
    
    cy.get('[data-testid="loading-indicator"]').should('be.visible');
    cy.get('[data-testid="audio-grid"]', { timeout: 30000 }).should('be.visible');
    cy.get('[data-testid="audio-player"]').should('have.length.at.least', 3);
  });
});
```

### Running Tests

```bash
# Unit tests
npm test

# Integration tests
npm run cypress

# With coverage
npm test -- --coverage
```

### Test Coverage Goals

- **Utilities**: 90%+ coverage
- **Components**: 70%+ coverage
- **API Routes**: 80%+ coverage

## Pull Request Process

### Before Submitting

1. ✅ Code follows style guidelines
2. ✅ All tests pass
3. ✅ New tests added for new features
4. ✅ Documentation updated
5. ✅ No console.log statements (use proper logging)
6. ✅ No commented-out code
7. ✅ TypeScript compiles without errors

### PR Checklist

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Performance improvement

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Screenshots (if applicable)
[Add screenshots]

## Related Issues
Closes #[issue number]
```

### Review Process

1. Submit PR to `develop` branch
2. Automated checks run (tests, linting, build)
3. Code review by maintainers
4. Address feedback
5. Approved PRs merged to `develop`
6. Periodic releases to `main`

## Project Structure

```
AI_EDM_HACKER/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   │   ├── generate/
│   │   ├── deconstruct/
│   │   └── library/
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Home page
│   └── globals.css           # Global styles
├── components/               # React components
│   ├── generate/
│   ├── deconstruct/
│   ├── library/
│   └── shared/
├── contexts/                 # React contexts
├── lib/                      # Utilities
│   ├── mongodb.ts
│   ├── rateLimiter.ts
│   └── validation.ts
├── models/                   # Database models
├── services/                 # Business logic
│   ├── musicGeneration.ts
│   ├── stemSeparation.ts
│   └── beatLibrary.ts
├── types/                    # TypeScript types
├── public/                   # Static assets
└── tests/                    # Test files
```

## API Development

### Adding New Endpoints

1. Create route handler in `app/api/[endpoint]/route.ts`
2. Implement business logic in `services/`
3. Add types in `types/index.ts`
4. Write tests
5. Update API.md documentation

**Template:**
```typescript
// app/api/example/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { exampleService } from '@/services/exampleService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = await exampleService.process(body);
    
    return NextResponse.json({
      success: true,
      data: result
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
```

## Component Development

### Creating New Components

1. Create component file in appropriate directory
2. Define prop interface
3. Implement component logic
4. Add styles using Tailwind
5. Write tests
6. Export from index.ts

## Performance Guidelines

- **Lazy load** heavy components
- **Memoize** expensive calculations
- **Debounce** user inputs (sliders, search)
- **Virtualize** long lists
- **Optimize images** (use Next.js Image component)
- **Code split** by route

## Accessibility Guidelines

- Use semantic HTML
- Add ARIA labels where needed
- Ensure keyboard navigation
- Test with screen readers
- Maintain color contrast (WCAG AA)
- Add focus indicators

## Questions?

- Open a GitHub Discussion
- Check existing issues
- Review documentation
- Ask in PR comments

## License

By contributing, you agree that your contributions will be licensed under the same license as the project.

---

Thank you for contributing to AI-EDM Hacker! 🎵✨
