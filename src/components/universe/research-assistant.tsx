'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Sparkles, Loader2, Trash2, MessageSquarePlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

const EXAMPLE_PROMPTS = [
  'Simulate a neutron star collision',
  'Calculate orbital mechanics for a Mars mission',
  'Model a fusion reactor plasma confinement',
  'Analyze climate feedback loops',
]

const FOLLOW_UP_SUGGESTIONS: Record<string, string[]> = {
  default: ['Tell me more', 'Explain the math', 'Show simulation steps', 'Compare alternatives'],
}

const messageVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
  },
}

function generateId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
}

/** Format timestamp as relative time */
function formatRelativeTime(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (seconds < 60) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

/** Simple markdown-like formatting for assistant messages */
function formatAssistantContent(content: string) {
  // Split by code blocks first
  const parts = content.split(/(```[\s\S]*?```)/g)

  return parts.map((part, partIndex) => {
    // Code block
    if (part.startsWith('```') && part.endsWith('```')) {
      const codeContent = part.slice(3, -3)
      const firstNewline = codeContent.indexOf('\n')
      const language = firstNewline > 0 ? codeContent.slice(0, firstNewline).trim() : ''
      const code = firstNewline > 0 ? codeContent.slice(firstNewline + 1) : codeContent

      return (
        <div key={partIndex} className="my-2.5 rounded-lg overflow-hidden">
          {language && (
            <div className="px-3 py-1.5 text-[10px] font-mono text-white/40 uppercase tracking-wider bg-white/[0.03] border-b border-white/5">
              {language}
            </div>
          )}
          <pre className="px-3 py-2.5 text-xs font-mono overflow-x-auto text-cyan-300/80 bg-black/30">
            <code>{code}</code>
          </pre>
        </div>
      )
    }

    // Process inline formatting
    const lines = part.split('\n')
    return (
      <span key={partIndex}>
        {lines.map((line, lineIndex) => {
          // Heading
          if (line.startsWith('### ')) {
            return (
              <span key={lineIndex} className="block text-sm font-semibold text-white/90 mt-3 mb-1">
                {line.slice(4)}
              </span>
            )
          }
          if (line.startsWith('## ')) {
            return (
              <span key={lineIndex} className="block text-base font-bold text-white/90 mt-3 mb-1">
                {line.slice(3)}
              </span>
            )
          }

          // List items
          if (line.match(/^[-*]\s/)) {
            return (
              <span key={lineIndex} className="block pl-3 relative text-white/75">
                <span className="absolute left-0 text-purple-400/60">•</span>
                {formatInlineMarkdown(line.slice(2))}
              </span>
            )
          }
          if (line.match(/^\d+\.\s/)) {
            const match = line.match(/^(\d+\.)\s(.*)$/)
            if (match) {
              return (
                <span key={lineIndex} className="block pl-4 relative text-white/75">
                  <span className="absolute left-0 text-purple-400/60 font-mono text-[11px]">{match[1]}</span>
                  {formatInlineMarkdown(match[2])}
                </span>
              )
            }
          }

          // Empty line
          if (line.trim() === '') {
            return <span key={lineIndex} className="block h-2" />
          }

          // Regular paragraph
          return (
            <span key={lineIndex} className="block text-white/75">
              {formatInlineMarkdown(line)}
            </span>
          )
        })}
      </span>
    )
  })
}

/** Format inline markdown: bold, italic, inline code */
function formatInlineMarkdown(text: string) {
  // Split by inline code first
  const codeParts = text.split(/(`[^`]+`)/g)

  return codeParts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded text-[11px] font-mono bg-black/30 text-cyan-300/90 border border-white/5"
        >
          {part.slice(1, -1)}
        </code>
      )
    }

    // Bold
    const boldParts = part.split(/(\*\*[^*]+\*\*)/g)
    return boldParts.map((bp, j) => {
      if (bp.startsWith('**') && bp.endsWith('**')) {
        return (
          <strong key={`${i}-${j}`} className="font-semibold text-white/90">
            {bp.slice(2, -2)}
          </strong>
        )
      }
      // Italic
      const italicParts = bp.split(/(\*[^*]+\*)/g)
      return italicParts.map((ip, k) => {
        if (ip.startsWith('*') && ip.endsWith('*') && !ip.startsWith('**')) {
          return <em key={`${i}-${j}-${k}`}>{ip.slice(1, -1)}</em>
        }
        return ip
      })
    })
  })
}

/** Wave animation typing indicator */
function WaveTypingIndicator() {
  return (
    <div className="flex items-center gap-[3px]">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-purple-400"
          animate={{
            height: ['6px', '16px', '6px'],
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: i * 0.12,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

/** Animated bot icon for empty state */
function AnimatedBotIcon() {
  return (
    <div className="relative">
      {/* Outer pulse ring */}
      <motion.div
        className="absolute inset-0 rounded-2xl"
        style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}
        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Middle glow */}
      <motion.div
        className="absolute -inset-2 rounded-3xl blur-md"
        style={{ backgroundColor: 'rgba(139, 92, 246, 0.2)' }}
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Icon container */}
      <motion.div
        className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
        style={{
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          boxShadow: '0 0 30px -5px rgba(139, 92, 246, 0.2)',
          border: '1px solid rgba(139, 92, 246, 0.15)',
        }}
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Bot className="w-10 h-10 text-purple-400" />
      </motion.div>
    </div>
  )
}

export function ResearchAssistant() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      const viewport = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]')
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight
      }
    }
  }, [messages, isLoading])

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: text.trim(),
      timestamp: Date.now(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setError(null)
    setIsLoading(true)

    try {
      // Build history from current messages
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }))

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text.trim(), history }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get a response.')
      }

      const assistantMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: data.response,
        timestamp: Date.now(),
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An unexpected error occurred.'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleExampleClick = (prompt: string) => {
    sendMessage(prompt)
  }

  const handleClearChat = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  // Get the last assistant message for follow-up suggestions
  const lastAssistantMessage = messages.length > 0
    ? [...messages].reverse().find((m) => m.role === 'assistant')
    : null

  return (
    <section id="assistant" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-purple-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI Research Assistant
            </span>
          </h2>
          <p className="text-white/60 text-lg sm:text-xl max-w-2xl mx-auto">
            Ask anything about scientific simulations
          </p>
        </motion.div>

        {/* Chat Container */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 0 60px -15px rgba(139, 92, 246, 0.12)',
          }}
        >
          {/* Top accent gradient line */}
          <div
            className="h-[2px] w-full"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.5), rgba(139, 92, 246, 0.5), transparent)',
            }}
          />

          {/* Chat Header with Clear button */}
          <div
            className="flex items-center justify-between px-4 sm:px-6 py-3"
            style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}
          >
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded-md flex items-center justify-center"
                style={{ backgroundColor: 'rgba(139, 92, 246, 0.12)' }}
              >
                <Bot className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <span className="text-xs font-medium text-white/60">Research Assistant</span>
              {messages.length > 0 && (
                <span className="text-[10px] text-white/30 font-mono">
                  {messages.length} message{messages.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 h-7 px-2"
                onClick={handleClearChat}
              >
                <Trash2 className="w-3 h-3 mr-1.5" />
                Clear Chat
              </Button>
            )}
          </div>

          {/* Messages Area */}
          <ScrollArea ref={scrollRef} className="h-[400px] sm:h-[460px]">
            <div className="p-4 sm:p-6 space-y-4">
              {/* Empty State - Example Prompts with animated bot */}
              {messages.length === 0 && !isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col items-center justify-center py-10 sm:py-16"
                >
                  <div className="mb-8">
                    <AnimatedBotIcon />
                  </div>
                  <p className="text-white/50 text-sm mb-8 text-center max-w-md">
                    Start a conversation with the AI Research Assistant. Try one of these examples:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                    {EXAMPLE_PROMPTS.map((prompt, i) => (
                      <motion.button
                        key={prompt}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: i * 0.08 }}
                        onClick={() => handleExampleClick(prompt)}
                        className="group text-left px-4 py-3 rounded-xl text-sm transition-all duration-200 cursor-pointer"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.03)',
                          border: '1px solid rgba(255, 255, 255, 0.06)',
                          color: 'rgba(255, 255, 255, 0.6)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.08)'
                          e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)'
                          e.currentTarget.style.color = 'rgba(255, 255, 255, 0.9)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)'
                          e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'
                        }}
                      >
                        <Sparkles className="w-3 h-3 inline-block mr-2 text-purple-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                        {prompt}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Message List */}
              <AnimatePresence mode="popLayout">
                {messages.map((msg, msgIndex) => (
                  <motion.div
                    key={msg.id}
                    variants={messageVariants}
                    initial="hidden"
                    animate="visible"
                    layout
                    className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    {/* Avatar */}
                    <div
                      className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center mt-0.5"
                      style={{
                        backgroundColor:
                          msg.role === 'user'
                            ? 'rgba(0, 212, 255, 0.12)'
                            : 'rgba(139, 92, 246, 0.12)',
                        boxShadow:
                          msg.role === 'user'
                            ? '0 0 12px -2px rgba(0, 212, 255, 0.2)'
                            : '0 0 12px -2px rgba(139, 92, 246, 0.2)',
                      }}
                    >
                      {msg.role === 'user' ? (
                        <User className="w-4 h-4 text-cyan-400" />
                      ) : (
                        <Bot className="w-4 h-4 text-purple-400" />
                      )}
                    </div>

                    {/* Message Bubble */}
                    <div className="max-w-[80%] sm:max-w-[75%]">
                      <div
                        className="rounded-2xl px-4 py-3 text-sm leading-relaxed"
                        style={{
                          backgroundColor:
                            msg.role === 'user'
                              ? 'rgba(0, 212, 255, 0.08)'
                              : 'rgba(139, 92, 246, 0.08)',
                          border:
                            msg.role === 'user'
                              ? '1px solid rgba(0, 212, 255, 0.15)'
                              : '1px solid rgba(139, 92, 246, 0.15)',
                          boxShadow:
                            msg.role === 'user'
                              ? '0 0 20px -5px rgba(0, 212, 255, 0.12)'
                              : '0 0 20px -5px rgba(139, 92, 246, 0.12)',
                          color:
                            msg.role === 'user'
                              ? 'rgba(0, 212, 255, 0.95)'
                              : 'rgba(255, 255, 255, 0.88)',
                        }}
                      >
                        {msg.role === 'assistant' ? (
                          formatAssistantContent(msg.content)
                        ) : (
                          <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                        )}
                      </div>
                      {/* Timestamp */}
                      <div
                        className={`text-[10px] mt-1.5 font-mono ${
                          msg.role === 'user' ? 'text-right' : 'text-left'
                        }`}
                        style={{ color: 'rgba(255, 255, 255, 0.25)' }}
                      >
                        {formatRelativeTime(msg.timestamp)}
                      </div>

                      {/* Suggested follow-ups after the last assistant message */}
                      {msg.role === 'assistant' && msgIndex === messages.length - 1 && !isLoading && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.2 }}
                          className="flex flex-wrap gap-1.5 mt-2.5"
                        >
                          {(FOLLOW_UP_SUGGESTIONS.default).map((suggestion) => (
                            <button
                              key={suggestion}
                              onClick={() => sendMessage(suggestion)}
                              className="text-[10px] font-medium px-2.5 py-1 rounded-full transition-all duration-200 cursor-pointer"
                              style={{
                                backgroundColor: 'rgba(139, 92, 246, 0.06)',
                                border: '1px solid rgba(139, 92, 246, 0.12)',
                                color: 'rgba(167, 139, 250, 0.7)',
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.12)'
                                e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)'
                                e.currentTarget.style.color = 'rgba(167, 139, 250, 1)'
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.06)'
                                e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.12)'
                                e.currentTarget.style.color = 'rgba(167, 139, 250, 0.7)'
                              }}
                            >
                              <MessageSquarePlus className="w-2.5 h-2.5 inline mr-1 opacity-60" />
                              {suggestion}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Typing Indicator - wave pattern */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3"
                >
                  <div
                    className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center mt-0.5"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.12)',
                      boxShadow: '0 0 12px -2px rgba(139, 92, 246, 0.2)',
                    }}
                  >
                    <Bot className="w-4 h-4 text-purple-400" />
                  </div>
                  <div
                    className="rounded-2xl px-4 py-3 flex items-center"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.08)',
                      border: '1px solid rgba(139, 92, 246, 0.15)',
                      boxShadow: '0 0 20px -5px rgba(139, 92, 246, 0.12)',
                    }}
                  >
                    <WaveTypingIndicator />
                  </div>
                </motion.div>
              )}

              {/* Error Message */}
              {error && !isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-center"
                >
                  <div
                    className="rounded-xl px-4 py-3 text-sm text-center max-w-md"
                    style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.08)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      color: 'rgba(239, 68, 68, 0.9)',
                    }}
                  >
                    {error}
                  </div>
                </motion.div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div
            className="p-4 sm:p-6 pt-2 sm:pt-3"
            style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}
          >
            <form onSubmit={handleSubmit} className="flex gap-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about simulations, physics models, equations..."
                disabled={isLoading}
                className="flex-1 h-11 rounded-xl text-sm border-0 focus-visible:ring-purple-500/30 focus-visible:border-purple-500/40"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  color: 'rgba(255, 255, 255, 0.9)',
                }}
              />
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                size="icon"
                className="h-11 w-11 rounded-xl shrink-0 transition-all duration-200 border-0"
                style={{
                  backgroundColor: input.trim()
                    ? 'rgba(139, 92, 246, 0.2)'
                    : 'rgba(255, 255, 255, 0.05)',
                  color: input.trim()
                    ? 'rgb(167, 139, 250)'
                    : 'rgba(255, 255, 255, 0.3)',
                  boxShadow: input.trim()
                    ? '0 0 15px -3px rgba(139, 92, 246, 0.3)'
                    : 'none',
                }}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
