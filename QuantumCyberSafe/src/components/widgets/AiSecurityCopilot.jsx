import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Bot, Send, Sparkles, X } from 'lucide-react'
import { askCopilot, COPILOT_SUGGESTED_PROMPTS } from '../../api/copilot'

const INITIAL_MESSAGES = [
  {
    id: 'msg-ai-welcome',
    role: 'assistant',
    text: 'Hi! I answer questions using your latest QuantumCyberSafe scan results: PQ readiness, top risks, vulnerable algorithms, certificates, providers and remediation. Pick a suggestion below or type a question.',
  },
]

export default function AiSecurityCopilot() {
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState(INITIAL_MESSAGES)
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  const containerRef = useRef(null)
  const chatEndRef = useRef(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    }
  }, [messages, isTyping, isOpen])

  useEffect(() => {
    if (!isOpen) return undefined

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  async function sendPrompt(rawText) {
    const text = rawText.trim()
    if (!text || isTyping) return

    const userMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      text,
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue('')
    setIsTyping(true)

    let reply
    try {
      reply = await askCopilot(text)
    } catch (err) {
      reply = {
        text: `Sorry, I couldn't fetch your scan data: ${err.message}`,
        error: true,
      }
    }
    if (!mountedRef.current) return
    setMessages((prev) => [
      ...prev,
      { id: `msg-ai-${Date.now()}`, role: 'assistant', ...reply },
    ])
    setIsTyping(false)
  }

  function handleSubmit(e) {
    e.preventDefault()
    sendPrompt(inputValue)
  }

  return (
    <>
      <div
        ref={containerRef}
        className="fixed bottom-5 right-5 z-50 sm:bottom-6 sm:right-6"
      >
        {/* White & Blue Floating Chat Popup with Smooth Transition */}
        <section
          role="dialog"
          aria-label="AI Security Copilot"
          aria-hidden={!isOpen}
          className={`fixed bottom-22 right-4 z-50 flex h-[520px] max-h-[calc(100vh-8rem)] w-[calc(100vw-2rem)] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-[0_24px_60px_-12px_rgba(30,58,138,0.25),0_4px_12px_rgba(15,23,42,0.06)] transition-all duration-200 sm:bottom-24 sm:right-6 sm:w-[390px] ${
            isOpen
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none translate-y-3 scale-95 opacity-0'
          }`}
        >
          {/* Top Blue Accent Bar */}
          <div className="pointer-events-none h-1 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400" />

          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-blue-100 bg-[#F8FAFF] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-sm">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-sm font-bold text-[#0B2249]">
                    AI Security Copilot
                  </h2>
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                    Beta
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Ask anything about your quantum security...
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Security Copilot"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-white text-slate-500 transition hover:border-blue-400 hover:text-[#0B2249]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Chat Messages Area */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-white px-4 py-4">
            {messages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-blue-600 to-sky-500 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-white shadow-sm">
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
                    <Bot className="h-3.5 w-3.5" />
                  </div>

                  <div
                    className={`min-w-0 flex-1 space-y-2.5 rounded-2xl rounded-tl-sm border p-3.5 text-xs leading-relaxed ${
                      msg.error
                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                        : 'border-blue-100 bg-[#F4F8FF] text-slate-700'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.highlights?.length ? (
                      <ul className="space-y-1 border-t border-blue-100 pt-2">
                        {msg.highlights.map((bullet, i) => (
                          <li
                            key={`${i}-${bullet}`}
                            className="flex items-start gap-1.5 break-words text-[11px] font-medium text-blue-900"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {msg.links?.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.links.map((link) => (
                          <button
                            key={link.to}
                            type="button"
                            onClick={() => {
                              navigate(link.to)
                              setIsOpen(false)
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-blue-700"
                          >
                            <span>{link.label}</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              )
            )}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-blue-100 bg-[#F4F8FF] px-3.5 py-2.5">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-600 [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-sky-500 [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-500" />
                  <span className="ml-1.5 text-[11px] text-slate-500">
                    Checking your scan data...
                  </span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Quick-Action Suggested Prompt Pills + Input Bar */}
          <div className="border-t border-blue-100 bg-[#F8FAFF] p-3.5">
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {COPILOT_SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isTyping}
                  onClick={() => sendPrompt(prompt)}
                  className="rounded-full border border-blue-200 bg-white px-2.5 py-1 text-[10.5px] font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-50 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask a question..."
                aria-label="Ask AI Security Copilot a question"
                className="h-10 min-w-0 flex-1 rounded-xl border border-blue-200 bg-white px-3.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="submit"
                disabled={isTyping || !inputValue.trim()}
                aria-label="Send question"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-[0_4px_14px_-2px_rgba(37,99,235,0.5)] transition hover:from-blue-700 hover:to-sky-600 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>

        {/* Floating Blue AI Chatbot Icon Button */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={
            isOpen ? 'Close AI Security Copilot' : 'Open AI Security Copilot'
          }
          aria-expanded={isOpen}
          title="AI Security Copilot"
          className="group relative flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-300/60 bg-gradient-to-br from-blue-600 via-blue-500 to-sky-500 text-white shadow-[0_10px_28px_-4px_rgba(37,99,235,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-105 hover:shadow-[0_14px_34px_-2px_rgba(37,99,235,0.85)] focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <span className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-br from-blue-400/35 to-sky-400/35 opacity-60 blur-md transition-opacity duration-300 group-hover:opacity-100" />
          <span className="relative flex items-center justify-center">
            {isOpen ? (
              <X className="h-6 w-6 text-white" strokeWidth={2.1} />
            ) : (
              <>
                <Bot className="h-6 w-6 text-white" strokeWidth={1.9} />
                <Sparkles className="absolute -right-2 -top-2 h-3.5 w-3.5 text-sky-100" />
              </>
            )}
          </span>
        </button>
      </div>
    </>
  )
}
