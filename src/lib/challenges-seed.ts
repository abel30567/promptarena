export const seedChallenges = [
  {
    title: 'Hello Component',
    slug: 'hello-component',
    description: `# Hello Component

Build a React component that displays a **greeting card** with the following requirements:

## Requirements
1. Accept \`name\` and \`message\` props
2. Display the name in a heading (e.g., "Hello, {name}! 👋")
3. Display the message in a paragraph below
4. The card should have a **styled border** (at least 2px, with border-radius)
5. Use a dark theme color scheme
6. The card should have proper padding and max-width

## Example
\`\`\`
┌─────────────────────────────┐
│  Hello, World! 👋            │
│  Welcome to PromptArena!     │
└─────────────────────────────┘
\`\`\`

## Hints
- Think about what props make sense
- Consider using inline styles or a CSS-in-JS approach
- Make it visually appealing!`,
    difficulty: 'EASY' as const,
    starterCode: `// Build a greeting card component
// Props: name (string), message (string)
// Must have: styled border, heading with name, paragraph with message

export default function GreetingCard({ name, message }) {
  return (
    <div>
      {/* Your code here */}
    </div>
  );
}`,
    testSuite: {
      tests: [
        {
          id: 'has-container',
          name: 'Has a container with border',
          type: 'element',
          selector: 'div',
          check: 'exists',
          description: 'Component should render a container div',
        },
        {
          id: 'has-heading',
          name: 'Displays greeting with name',
          type: 'content',
          pattern: 'Hello',
          check: 'contains',
          description: 'Should display a greeting',
        },
        {
          id: 'has-name-prop',
          name: 'Uses the name prop',
          type: 'content',
          pattern: 'World',
          check: 'contains',
          description: 'Should display the provided name',
        },
        {
          id: 'has-styled-border',
          name: 'Has styled border',
          type: 'style',
          property: 'border',
          check: 'exists',
          description: 'Container should have a visible border',
        },
        {
          id: 'has-border-radius',
          name: 'Has border radius',
          type: 'style',
          property: 'borderRadius',
          check: 'exists',
          description: 'Container should have rounded corners',
        },
      ],
    },
    timeLimit: 300,
  },
  {
    title: 'Responsive Nav',
    slug: 'responsive-nav',
    description: `# Responsive Navigation Bar

Build a **responsive navigation bar** that adapts to different screen sizes.

## Requirements
1. Display a **logo/brand name** on the left
2. Show navigation links on the right (at least 4 links)
3. On **desktop** (>768px): links displayed horizontally
4. On **mobile** (≤768px): links hidden behind a **hamburger menu button**
5. Clicking the hamburger toggles the mobile menu
6. Dark theme styling
7. Smooth transitions for the mobile menu

## Navigation Items
- Home
- Challenges
- Leaderboard
- Profile

## Hints
- Use React state to track menu open/closed
- Consider using CSS media queries
- The hamburger icon can be a simple ☰ character
- Don't forget accessibility (aria-label on the button)`,
    difficulty: 'MEDIUM' as const,
    starterCode: `// Build a responsive navigation bar
// Desktop: horizontal links
// Mobile: hamburger menu with toggleable dropdown
// Must include: logo, 4+ nav links, hamburger button

export default function ResponsiveNav() {
  return (
    <nav>
      {/* Your code here */}
    </nav>
  );
}`,
    testSuite: {
      tests: [
        {
          id: 'has-nav',
          name: 'Has nav element',
          type: 'element',
          selector: 'nav',
          check: 'exists',
          description: 'Should render a nav element',
        },
        {
          id: 'has-brand',
          name: 'Has brand/logo',
          type: 'element',
          selector: 'a',
          check: 'exists',
          description: 'Should have a brand/logo link',
        },
        {
          id: 'has-links',
          name: 'Has navigation links',
          type: 'content',
          pattern: 'Home',
          check: 'contains',
          description: 'Should display navigation links',
        },
        {
          id: 'has-hamburger',
          name: 'Has hamburger button',
          type: 'element',
          selector: 'button',
          check: 'exists',
          description: 'Should have a hamburger menu button',
        },
        {
          id: 'has-multiple-links',
          name: 'Has at least 4 links',
          type: 'content',
          pattern: 'Leaderboard',
          check: 'contains',
          description: 'Should have multiple navigation items',
        },
      ],
    },
    timeLimit: 600,
  },
  {
    title: 'Todo App',
    slug: 'todo-app',
    description: `# Todo Application

Build a **fully functional todo application** with complete CRUD operations and filtering.

## Requirements
1. **Add todos**: Input field + Add button (also support Enter key)
2. **Complete todos**: Checkbox to toggle completion status
3. **Delete todos**: Delete button on each todo
4. **Filter todos**: Three filter buttons - All, Active, Completed
5. **Item count**: Show remaining active items count
6. Visual distinction between completed and active todos (strikethrough, opacity, etc.)
7. Dark theme styling
8. Clean, organized layout

## Interactions
- Type in input → press Enter or click Add → todo appears in list
- Click checkbox → todo toggles between complete/incomplete
- Click delete (×) → todo is removed
- Click filter buttons → list updates to show matching todos
- Counter updates automatically

## Hints
- Use useState for todos array, input value, and current filter
- Each todo needs: id, text, completed
- Filter is a derived state from the todos array
- Don't forget edge cases (empty input, no todos)`,
    difficulty: 'HARD' as const,
    starterCode: `// Build a fully functional todo application
// Features: add, complete, delete, filter (all/active/completed)
// Must include: input, add button, checkboxes, delete buttons, filter buttons, item count

export default function TodoApp() {
  return (
    <div>
      {/* Your code here */}
    </div>
  );
}`,
    testSuite: {
      tests: [
        {
          id: 'has-input',
          name: 'Has input field',
          type: 'element',
          selector: 'input[type="text"],input:not([type])',
          check: 'exists',
          description: 'Should have a text input for new todos',
        },
        {
          id: 'has-add-button',
          name: 'Has add button',
          type: 'content',
          pattern: 'Add',
          check: 'contains',
          description: 'Should have an Add button',
        },
        {
          id: 'has-filters',
          name: 'Has filter buttons',
          type: 'content',
          pattern: 'All',
          check: 'contains',
          description: 'Should have filter buttons (All, Active, Completed)',
        },
        {
          id: 'has-active-filter',
          name: 'Has active filter',
          type: 'content',
          pattern: 'Active',
          check: 'contains',
          description: 'Should have an Active filter button',
        },
        {
          id: 'has-completed-filter',
          name: 'Has completed filter',
          type: 'content',
          pattern: 'Completed',
          check: 'contains',
          description: 'Should have a Completed filter button',
        },
        {
          id: 'has-counter',
          name: 'Shows item count',
          type: 'content',
          pattern: 'items left',
          check: 'contains',
          description: 'Should display remaining items count',
        },
      ],
    },
    timeLimit: 900,
  },
]
