'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

const EXAMPLE_PROMPTS = [
  'Simulate a neutron star collision',
  'Calculate orbital mechanics for a Mars mission',
  'Model a fusion reactor plasma confinement',
  'Analyze climate feedback loops',
]

const messageVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] },
  },
}

function generateId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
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
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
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

          {/* Messages Area */}
          <ScrollArea ref={scrollRef} className="h-[400px] sm:h-[460px]">
            <div className="p-4 sm:p-6 space-y-4">
              {/* Empty State - Example Prompts */}
              {messages.length === 0 && !isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col items-center justify-center py-10 sm:py-16"
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.1)',
                      boxShadow: '0 0 30px -5px rgba(139, 92, 246, 0.2)',
                    }}
                  >
                    <Bot className="w-8 h-8 text-purple-400" />
                  </div>
                  <p className="text-white/40 text-sm mb-8 text-center max-w-md">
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
                {messages.map((msg) => (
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
                    <div
                      className="max-w-[80%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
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
                      <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Typing Indicator */}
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
                    className="rounded-2xl px-4 py-3 flex items-center gap-1.5"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.08)',
                      border: '1px solid rgba(139, 92, 246, 0.15)',
                      boxShadow: '0 0 20px -5px rgba(139, 92, 246, 0.12)',
                    }}
                  >
                    <motion.span
                      className="w-2 h-2 rounded-full bg-purple-400"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: 0 }}
                    />
                    <motion.span
                      className="w-2 h-2 rounded-full bg-purple-400"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.span
                      className="w-2 h-2 rounded-full bg-purple-400"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }}
                    />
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
