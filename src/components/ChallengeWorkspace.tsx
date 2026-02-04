'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import TokenCounter from './TokenCounter'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface TestResult {
  id: string
  name: string
  passed: boolean
  description: string
}

interface ChallengeWorkspaceProps {
  challenge: {
    id: string
    title: string
    slug: string
    description: string
    difficulty: string
    starterCode: string
    testSuite: any
    timeLimit: number
  }
}

export default function ChallengeWorkspace({ challenge }: ChallengeWorkspaceProps) {
  const [prompt, setPrompt] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [generatedCode, setGeneratedCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [submissionId, setSubmissionId] = useState<string | null>(null)
  const [tokens, setTokens] = useState({
    input: 0,
    output: 0,
    total: 0,
    turns: 0,
  })
  const [testResults, setTestResults] = useState<TestResult[]>([])
  const [testStatus, setTestStatus] = useState<string>('')
  const [score, setScore] = useState<number | null>(null)
  const [startTime] = useState<number>(Date.now())
  const [activeTab, setActiveTab] = useState<'preview' | 'tests'>('preview')
  const [leftPanel, setLeftPanel] = useState<'description' | 'prompt'>('description')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = useCallback(async () => {
    if (!prompt.trim() || isLoading) return

    const userMessage: Message = { role: 'user', content: prompt }
    setMessages((prev) => [...prev, userMessage])
    setPrompt('')
    setIsLoading(true)
    setLeftPanel('prompt')

    try {
      const res = await fetch(`/api/challenges/${challenge.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          submissionId,
          challengeSlug: challenge.slug,
        }),
      })

      const data = await res.json()

      if (data.aiResponse) {
        const assistantMessage: Message = {
          role: 'assistant',
          content: data.aiResponse,
        }
        setMessages((prev) => [...prev, assistantMessage])
        setGeneratedCode(data.aiResponse)

        if (data.submission?.id) {
          setSubmissionId(data.submission.id)
        }

        setTokens({
          input: data.tokens?.cumulative
            ? tokens.input + (data.tokens?.input || 0)
            : data.tokens?.input || 0,
          output: data.tokens?.cumulative
            ? tokens.output + (data.tokens?.output || 0)
            : data.tokens?.output || 0,
          total: data.tokens?.cumulative || data.tokens?.total || 0,
          turns: tokens.turns + 1,
        })
      }
    } catch (error) {
      console.error('Submit error:', error)
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: '// Error: Failed to get AI response. Please try again.' },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [prompt, isLoading, challenge, submissionId, tokens])

  const handleValidate = async () => {
    if (!generatedCode) return

    const timeTaken = Math.floor((Date.now() - startTime) / 1000)

    try {
      const res = await fetch(`/api/challenges/${challenge.id}/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: generatedCode,
          submissionId,
          timeTaken,
        }),
      })

      const data = await res.json()
      setTestResults(data.results || [])
      setTestStatus(data.status)
      setScore(data.score)
      setActiveTab('tests')
    } catch (error) {
      console.error('Validate error:', error)
    }
  }

  const getPreviewHtml = () => {
    if (!generatedCode) return ''
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #0f0f23; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel">
    ${generatedCode}
    
    const Component = typeof exports !== 'undefined' && exports.default ? exports.default : 
                      typeof module !== 'undefined' && module.exports ? module.exports :
                      (() => {
                        // Try to find the default export
                        const match = \`${generatedCode.replace(/`/g, '\\`')}\`.match(/export\\s+default\\s+function\\s+(\\w+)/);
                        if (match) return eval(match[1]);
                        return () => React.createElement('div', null, 'Component not found');
                      })();
    
    try {
      const root = ReactDOM.createRoot(document.getElementById('root'));
      root.render(React.createElement(Component));
    } catch(e) {
      document.getElementById('root').innerHTML = '<pre style="color: #ef4444; padding: 20px; font-family: monospace;">' + e.message + '</pre>';
    }
  </script>
</body>
</html>`
  }

  const renderMarkdown = (text: string) => {
    return text
      .replace(/^### (.*$)/gm, '<h3 class="text-lg font-semibold text-white mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gm, '<h2 class="text-xl font-bold text-white mt-6 mb-3">$1</h2>')
      .replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold text-white mt-6 mb-4">$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="bg-gray-800 text-indigo-300 px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
      .replace(/^- (.*$)/gm, '<li class="ml-4 text-gray-300 mb-1">• $1</li>')
      .replace(/^\d+\. (.*$)/gm, '<li class="ml-4 text-gray-300 mb-1">$1</li>')
      .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre class="bg-gray-950 border border-gray-800 rounded-lg p-4 my-3 overflow-x-auto"><code class="text-sm font-mono text-gray-300">$2</code></pre>')
      .replace(/\n\n/g, '<br/><br/>')
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-gray-950">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <h1 className="text-white font-semibold">{challenge.title}</h1>
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
              challenge.difficulty === 'EASY'
                ? 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400'
                : challenge.difficulty === 'MEDIUM'
                  ? 'bg-amber-400/10 border-amber-400/20 text-amber-400'
                  : 'bg-red-400/10 border-red-400/20 text-red-400'
            }`}
          >
            {challenge.difficulty}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <TokenCounter
            inputTokens={tokens.input}
            outputTokens={tokens.output}
            totalTokens={tokens.total}
            turns={tokens.turns}
          />
          <button
            onClick={handleValidate}
            disabled={!generatedCode}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 disabled:text-gray-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Run Tests
          </button>
        </div>
      </div>

      {/* Three-panel layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Description & Prompt */}
        <div className="w-[380px] min-w-[320px] border-r border-gray-800 flex flex-col">
          {/* Panel tabs */}
          <div className="flex border-b border-gray-800">
            <button
              onClick={() => setLeftPanel('description')}
              className={`flex-1 px-4 py-2.5 text-sm font-medium transition-colors ${
                leftPanel === 'description'
                  ? 'text-white border-b-2 border-indigo-500 bg-gray-900/50'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              Description
            </button>
            <button
              onClick={() => setLeftPanel('prompt')}
              className={`flex-1 px-4 py-2.5 text-sm font-medium transition-colors ${
                leftPanel === 'prompt'
                  ? 'text-white border-b-2 border-indigo-500 bg-gray-900/50'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              Prompt
            </button>
          </div>

          {leftPanel === 'description' ? (
            <div className="flex-1 overflow-y-auto p-5 prose prose-invert prose-sm">
              <div
                className="text-gray-300 text-sm leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(challenge.description) }}
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <div className="text-center text-gray-500 mt-12">
                    <div className="text-4xl mb-3">💬</div>
                    <p className="text-sm">Describe the component you want to build.</p>
                    <p className="text-xs mt-1 text-gray-600">
                      The AI will generate code based on your prompt.
                    </p>
                  </div>
                )}
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-800 text-gray-300 font-mono text-xs'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        msg.content
                      ) : (
                        <div className="max-h-32 overflow-y-auto">
                          <pre className="whitespace-pre-wrap">{msg.content.slice(0, 200)}...</pre>
                          <span className="text-indigo-400 text-xs">View full code →</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-800 rounded-lg px-4 py-3">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                        <div
                          className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
                          style={{ animationDelay: '0.1s' }}
                        />
                        <div
                          className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
                          style={{ animationDelay: '0.2s' }}
                        />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t border-gray-800">
                <div className="flex gap-2">
                  <textarea
                    ref={textareaRef}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSubmit()
                      }
                    }}
                    placeholder="Describe what you want to build..."
                    className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-gray-500"
                    rows={3}
                  />
                  <button
                    onClick={handleSubmit}
                    disabled={!prompt.trim() || isLoading}
                    className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:text-gray-500 text-white px-4 rounded-lg transition-colors self-end"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Center Panel - Code */}
        <div className="flex-1 flex flex-col border-r border-gray-800 min-w-0">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-800 bg-gray-900/50">
            <span className="text-sm text-gray-400 font-medium">Generated Code</span>
            {generatedCode && (
              <button
                onClick={() => navigator.clipboard.writeText(generatedCode)}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                Copy
              </button>
            )}
          </div>
          <div className="flex-1 overflow-auto bg-gray-950 p-4">
            {generatedCode ? (
              <pre className="text-sm font-mono text-gray-300 whitespace-pre-wrap leading-relaxed">
                <code>{generatedCode}</code>
              </pre>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-600">
                <div className="text-center">
                  <div className="text-5xl mb-4">🤖</div>
                  <p className="text-sm">Generated code will appear here</p>
                  <p className="text-xs mt-1 text-gray-700">
                    Submit a prompt to get started
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Preview & Tests */}
        <div className="w-[420px] min-w-[320px] flex flex-col">
          <div className="flex border-b border-gray-800">
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex-1 px-4 py-2.5 text-sm font-medium transition-colors ${
                activeTab === 'preview'
                  ? 'text-white border-b-2 border-indigo-500 bg-gray-900/50'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setActiveTab('tests')}
              className={`flex-1 px-4 py-2.5 text-sm font-medium transition-colors relative ${
                activeTab === 'tests'
                  ? 'text-white border-b-2 border-indigo-500 bg-gray-900/50'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              Tests
              {testResults.length > 0 && (
                <span
                  className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${
                    testStatus === 'PASSED'
                      ? 'bg-emerald-400/20 text-emerald-400'
                      : 'bg-red-400/20 text-red-400'
                  }`}
                >
                  {testResults.filter((r) => r.passed).length}/{testResults.length}
                </span>
              )}
            </button>
          </div>

          {activeTab === 'preview' ? (
            <div className="flex-1 bg-gray-950">
              {generatedCode ? (
                <iframe
                  srcDoc={getPreviewHtml()}
                  className="w-full h-full border-0"
                  sandbox="allow-scripts"
                  title="Preview"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-600">
                  <div className="text-center">
                    <div className="text-5xl mb-4">👁️</div>
                    <p className="text-sm">Live preview will appear here</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4">
              {testResults.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-600">
                  <div className="text-center">
                    <div className="text-5xl mb-4">🧪</div>
                    <p className="text-sm">Click &quot;Run Tests&quot; to validate</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Score display */}
                  {score !== null && (
                    <div
                      className={`rounded-lg p-4 border ${
                        testStatus === 'PASSED'
                          ? 'bg-emerald-400/5 border-emerald-400/20'
                          : 'bg-red-400/5 border-red-400/20'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div
                            className={`text-lg font-bold ${
                              testStatus === 'PASSED' ? 'text-emerald-400' : 'text-red-400'
                            }`}
                          >
                            {testStatus === 'PASSED' ? '✅ All Tests Passed!' : '❌ Some Tests Failed'}
                          </div>
                          <div className="text-gray-400 text-sm mt-1">
                            {testResults.filter((r) => r.passed).length} of {testResults.length} tests
                            passed
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-white">{score.toFixed(0)}</div>
                          <div className="text-gray-500 text-xs">points</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Test results */}
                  {testResults.map((result) => (
                    <div
                      key={result.id}
                      className={`rounded-lg p-3 border ${
                        result.passed
                          ? 'bg-emerald-400/5 border-emerald-400/20'
                          : 'bg-red-400/5 border-red-400/20'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{result.passed ? '✅' : '❌'}</span>
                        <div>
                          <div
                            className={`text-sm font-medium ${
                              result.passed ? 'text-emerald-300' : 'text-red-300'
                            }`}
                          >
                            {result.name}
                          </div>
                          <div className="text-xs text-gray-500 mt-0.5">{result.description}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
