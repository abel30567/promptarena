// Mock AI service - replace with real AI API (OpenAI, Anthropic, etc.) in production

interface AIResponse {
  content: string
  inputTokens: number
  outputTokens: number
  totalTokens: number
}

function estimateTokens(text: string): number {
  // Rough estimation: ~4 chars per token
  return Math.ceil(text.length / 4)
}

const MOCK_RESPONSES: Record<string, string> = {
  greeting: `import React from 'react';

export default function GreetingCard({ name = "World", message = "Welcome!" }) {
  return (
    <div style={{
      border: '2px solid #6366f1',
      borderRadius: '12px',
      padding: '24px',
      maxWidth: '400px',
      background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
      color: 'white',
      fontFamily: 'system-ui, sans-serif',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
    }}>
      <h2 style={{ margin: '0 0 8px', fontSize: '24px' }}>Hello, {name}! 👋</h2>
      <p style={{ margin: 0, opacity: 0.9, fontSize: '16px' }}>{message}</p>
    </div>
  );
}`,
  nav: `import React, { useState } from 'react';

export default function ResponsiveNav() {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <nav style={{
      background: '#1e1b4b',
      padding: '0 24px',
      fontFamily: 'system-ui, sans-serif',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: '1200px',
        margin: '0 auto',
        height: '64px',
      }}>
        <a href="#" style={{ color: 'white', fontSize: '20px', fontWeight: 'bold', textDecoration: 'none' }}>
          PromptArena
        </a>
        
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
          className="hamburger"
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            color: 'white',
            fontSize: '24px',
            cursor: 'pointer',
          }}
        >
          {isOpen ? '✕' : '☰'}
        </button>
        
        <div className="nav-links" style={{
          display: 'flex',
          gap: '24px',
          alignItems: 'center',
        }}>
          {['Home', 'Challenges', 'Leaderboard', 'Profile'].map(item => (
            <a
              key={item}
              href="#"
              style={{
                color: 'rgba(255,255,255,0.8)',
                textDecoration: 'none',
                fontSize: '14px',
                padding: '8px 0',
                transition: 'color 0.2s',
              }}
              onMouseOver={e => (e.target as HTMLElement).style.color = 'white'}
              onMouseOut={e => (e.target as HTMLElement).style.color = 'rgba(255,255,255,0.8)'}
            >
              {item}
            </a>
          ))}
        </div>
      </div>
      
      <style>{\`
        @media (max-width: 768px) {
          .hamburger { display: block !important; }
          .nav-links {
            display: \${isOpen ? 'flex' : 'none'} !important;
            flex-direction: column;
            padding-bottom: 16px;
          }
        }
      \`}</style>
    </nav>
  );
}`,
  todo: `import React, { useState } from 'react';

type Filter = 'all' | 'active' | 'completed';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const addTodo = () => {
    if (!input.trim()) return;
    setTodos([...todos, { id: Date.now(), text: input.trim(), completed: false }]);
    setInput('');
  };

  const toggleTodo = (id: number) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const filtered = todos.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const styles = {
    container: { maxWidth: '500px', margin: '0 auto', padding: '24px', fontFamily: 'system-ui', color: 'white', background: '#1e1b4b', borderRadius: '12px', minHeight: '400px' },
    header: { fontSize: '28px', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' as const },
    inputRow: { display: 'flex', gap: '8px', marginBottom: '16px' },
    input: { flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid #4338ca', background: '#312e81', color: 'white', fontSize: '14px', outline: 'none' },
    addBtn: { padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#6366f1', color: 'white', cursor: 'pointer', fontWeight: '600' },
    filters: { display: 'flex', gap: '8px', marginBottom: '16px', justifyContent: 'center' },
    filterBtn: (active: boolean) => ({ padding: '6px 16px', borderRadius: '20px', border: 'none', background: active ? '#6366f1' : '#312e81', color: 'white', cursor: 'pointer', fontSize: '13px' }),
    todoItem: (completed: boolean) => ({ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#312e81', borderRadius: '8px', marginBottom: '8px', opacity: completed ? 0.6 : 1 }),
    todoText: (completed: boolean) => ({ flex: 1, textDecoration: completed ? 'line-through' : 'none', fontSize: '14px' }),
    deleteBtn: { background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '18px' },
    count: { textAlign: 'center' as const, fontSize: '13px', opacity: 0.6, marginTop: '16px' },
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>📝 Todo App</h1>
      <div style={styles.inputRow}>
        <input
          style={styles.input}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTodo()}
          placeholder="Add a new todo..."
        />
        <button style={styles.addBtn} onClick={addTodo}>Add</button>
      </div>
      <div style={styles.filters}>
        {(['all', 'active', 'completed'] as Filter[]).map(f => (
          <button key={f} style={styles.filterBtn(filter === f)} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      <div>
        {filtered.map(todo => (
          <div key={todo.id} style={styles.todoItem(todo.completed)}>
            <input type="checkbox" checked={todo.completed} onChange={() => toggleTodo(todo.id)} />
            <span style={styles.todoText(todo.completed)}>{todo.text}</span>
            <button style={styles.deleteBtn} onClick={() => deleteTodo(todo.id)}>×</button>
          </div>
        ))}
      </div>
      <p style={styles.count}>{todos.filter(t => !t.completed).length} items left</p>
    </div>
  );
}`,
}

export async function mockAIGenerate(
  prompt: string,
  challengeSlug: string
): Promise<AIResponse> {
  // Simulate a delay
  await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 1000))

  const inputTokens = estimateTokens(prompt)

  // Try to match the challenge and return relevant mock code
  let responseContent: string

  if (challengeSlug.includes('hello') || challengeSlug.includes('greeting')) {
    responseContent = MOCK_RESPONSES.greeting
  } else if (challengeSlug.includes('nav')) {
    responseContent = MOCK_RESPONSES.nav
  } else if (challengeSlug.includes('todo')) {
    responseContent = MOCK_RESPONSES.todo
  } else {
    responseContent = `// Generated code for: ${prompt}\n\nexport default function Component() {\n  return <div>Generated Component</div>;\n}`
  }

  const outputTokens = estimateTokens(responseContent)

  return {
    content: responseContent,
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
  }
}
