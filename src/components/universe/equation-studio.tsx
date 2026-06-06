'use client'

import { useState, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Code2,
  Play,
  Check,
  Download,
  Variable,
  FunctionSquare,
  Braces,
  Sparkles,
  Eye,
  Terminal,
  ChevronRight,
  Zap,
  AlertCircle,
  ArrowRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

const defaultCode = `# Schwarzschild Radius
r_s = 2GM / c²

# Drake Equation
N = R* × f_p × n_e × f_l × f_i × f_c × L

# Navier-Stokes (simplified)
ρ(∂v/∂t + v·∇v) = -∇p + μ∇²v + f

# Python simulation
import numpy as np
def orbital_velocity(M, r):
    G = 6.674e-11
    return np.sqrt(G * M / r)`

const presetEquations = [
  { label: 'Schrödinger Eq', code: `# Schrödinger Equation\niℏ ∂ψ/∂t = Ĥψ\n# where Ĥ = -ℏ²/(2m) ∇² + V(x,t)` },
  { label: 'Navier-Stokes', code: `# Navier-Stokes Equation\nρ(∂v/∂t + v·∇v) = -∇p + μ∇²v + f\n# Incompressible flow condition: ∇·v = 0` },
  { label: "Maxwell's Eqs", code: `# Maxwell's Equations\n∇·E = ρ/ε₀\n∇·B = 0\n∇×E = -∂B/∂t\n∇×B = μ₀J + μ₀ε₀∂E/∂t` },
  { label: 'E=mc²', code: `# Mass-Energy Equivalence\nE = mc²\n# Rest energy of a particle\n# E: energy, m: mass, c: speed of light` },
  { label: 'Wave Eq', code: `# Wave Equation\n∂²u/∂t² = c² ∇²u\n# General solution: u(x,t) = f(x-ct) + g(x+ct)` },
  { label: 'Heat Eq', code: `# Heat Equation\n∂u/∂t = α ∇²u\n# α: thermal diffusivity\n# u: temperature distribution` },
]

const mathSymbols = [
  { symbol: '∫', label: 'Integral' },
  { symbol: '∂', label: 'Partial' },
  { symbol: '∇', label: 'Nabla' },
  { symbol: 'Σ', label: 'Sum' },
  { symbol: '√', label: 'Sqrt' },
  { symbol: 'π', label: 'Pi' },
  { symbol: '∞', label: 'Infinity' },
  { symbol: 'ℏ', label: 'h-bar' },
  { symbol: '×', label: 'Multiply' },
  { symbol: '²', label: 'Square' },
  { symbol: '³', label: 'Cube' },
  { symbol: 'ε', label: 'Epsilon' },
  { symbol: 'μ', label: 'Mu' },
  { symbol: 'ρ', label: 'Rho' },
  { symbol: 'ψ', label: 'Psi' },
  { symbol: 'λ', label: 'Lambda' },
  { symbol: 'Δ', label: 'Delta' },
  { symbol: 'θ', label: 'Theta' },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
}

/** Helper: convert hex color to "r, g, b" string for use in rgba() */
function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

/** Syntax highlight a line of code */
function highlightLine(line: string): React.ReactNode[] {
  const parts: React.ReactNode[] = []
  let i = 0

  // Greek letters and math symbols to highlight
  const greekLetters = /[αβγδεζηθικλμνξπρστυφχψωΓΔΘΛΞΠΣΦΨΩℏε]/g
  const operators = /[×÷±∓≈≠≤≥∝∈∀∃∇∂∫Σ∏√∞]/g

  // Split into segments: comments, strings, keywords, symbols, and plain text
  // First check if line is a comment
  const trimmed = line.trimStart()
  if (trimmed.startsWith('#')) {
    parts.push(
      <span key={0} className="text-white/30 italic">
        {line}
      </span>
    )
    return parts
  }

  // For non-comment lines, tokenize
  let remaining = line
  let keyIdx = 0

  // Process character by character with context
  const tokens: { text: string; type: 'greek' | 'operator' | 'keyword' | 'number' | 'string' | 'plain' }[] = []

  // Keywords
  const keywords = ['import', 'def', 'return', 'from', 'as', 'class', 'if', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'True', 'False', 'None']

  // Simple tokenizer
  let j = 0
  while (j < remaining.length) {
    const char = remaining[j]

    // Check for keywords
    let foundKeyword = false
    for (const kw of keywords) {
      if (remaining.substring(j, j + kw.length) === kw && (j === 0 || /[\s(=+\-*/<>[\]{},]/.test(remaining[j - 1]))) {
        const nextChar = remaining[j + kw.length]
        if (!nextChar || /[\s(=+\-*/<>[\]{},:]/.test(nextChar)) {
          tokens.push({ text: kw, type: 'keyword' })
          j += kw.length
          foundKeyword = true
          break
        }
      }
    }
    if (foundKeyword) continue

    // Check for numbers (including scientific notation)
    if (/[0-9]/.test(char)) {
      let num = ''
      while (j < remaining.length && /[0-9.eE\-+]/.test(remaining[j])) {
        num += remaining[j]
        j++
      }
      tokens.push({ text: num, type: 'number' })
      continue
    }

    // Check for Greek letters
    if (/[αβγδεζηθικλμνξπρστυφχψωΓΔΘΛΞΠΣΦΨΩℏε]/.test(char)) {
      tokens.push({ text: char, type: 'greek' })
      j++
      continue
    }

    // Check for operators
    if (/[×÷±∓≈≠≤≥∝∈∀∃∇∂∫Σ∏√∞]/.test(char)) {
      tokens.push({ text: char, type: 'operator' })
      j++
      continue
    }

    // Accumulate plain text
    let plain = ''
    while (j < remaining.length) {
      const c = remaining[j]
      if (
        /[αβγδεζηθικλμνξπρστυφχψωΓΔΘΛΞΠΣΦΨΩℏε]/.test(c) ||
        /[×÷±∓≈≠≤≥∝∈∀∃∇∂∫Σ∏√∞]/.test(c) ||
        /[0-9]/.test(c)
      ) break
      let kwMatch = false
      for (const kw of keywords) {
        if (remaining.substring(j, j + kw.length) === kw && (j === 0 || /[\s(=+\-*/<>[\]{},]/.test(remaining[j - 1]))) {
          const nextChar = remaining[j + kw.length]
          if (!nextChar || /[\s(=+\-*/<>[\]{},:]/.test(nextChar)) {
            kwMatch = true
            break
          }
        }
      }
      if (kwMatch) break
      plain += c
      j++
    }
    if (plain) {
      tokens.push({ text: plain, type: 'plain' })
    }
  }

  tokens.forEach((token, idx) => {
    switch (token.type) {
      case 'greek':
        parts.push(
          <span key={keyIdx++} className="text-pink-400">
            {token.text}
          </span>
        )
        break
      case 'operator':
        parts.push(
          <span key={keyIdx++} className="text-cyan-300">
            {token.text}
          </span>
        )
        break
      case 'keyword':
        parts.push(
          <span key={keyIdx++} className="text-purple-400">
            {token.text}
          </span>
        )
        break
      case 'number':
        parts.push(
          <span key={keyIdx++} className="text-amber-400">
            {token.text}
          </span>
        )
        break
      default:
        parts.push(
          <span key={keyIdx++} className="text-white/80">
            {token.text}
          </span>
        )
    }
  })

  return parts
}

interface ValidationResult {
  label: string
  passed: boolean
}

const extractedVariables = [
  { name: 'r_s', type: 'Length', value: '2GM/c²', color: '#00d4ff' },
  { name: 'G', type: 'Constant', value: '6.674×10⁻¹¹', color: '#10b981' },
  { name: 'c', type: 'Constant', value: '2.998×10⁸ m/s', color: '#10b981' },
  { name: 'M', type: 'Mass', value: 'Input param', color: '#f59e0b' },
  { name: 'N', type: 'Integer', value: 'Drake result', color: '#8b5cf6' },
  { name: 'R*', type: 'Rate', value: 'Star formation', color: '#8b5cf6' },
  { name: 'ρ', type: 'Density', value: 'Fluid density', color: '#ec4899' },
  { name: 'v', type: 'Vector', value: 'Velocity field', color: '#ec4899' },
  { name: 'μ', type: 'Viscosity', value: 'Dynamic', color: '#ec4899' },
  { name: 'f_p', type: 'Fraction', value: 'Planet fraction', color: '#8b5cf6' },
]

const simulationOutputs = [
  { label: 'Peak Schwarzschild radius', value: '2.954 km', unit: '(M = 1 M☉)', color: '#00d4ff' },
  { label: 'Orbital velocity at 1 AU', value: '29.78 km/s', unit: '(M = 1 M☉)', color: '#10b981' },
  { label: 'Drake estimate N', value: '~1,000–100,000', unit: 'civilizations', color: '#8b5cf6' },
  { label: 'Reynolds number', value: 'Re ≈ 2.3×10⁵', unit: '(turbulent)', color: '#ec4899' },
  { label: 'Computation time', value: '0.042s', unit: 'on GPU', color: '#f59e0b' },
]

export function EquationStudio() {
  const [code, setCode] = useState(defaultCode)
  const [isRunning, setIsRunning] = useState(false)
  const [hasRun, setHasRun] = useState(false)
  const [activeTab, setActiveTab] = useState('output')
  const [editorTab, setEditorTab] = useState('editor')

  const lineCount = useMemo(() => code.split('\n').length, [code])

  const validationResults: ValidationResult[] = [
    { label: '4 equations validated', passed: true },
    { label: 'Type checking passed', passed: true },
    { label: 'Dependencies resolved', passed: true },
  ]

  const handleRun = () => {
    setIsRunning(true)
    setHasRun(false)
    setTimeout(() => {
      setIsRunning(false)
      setHasRun(true)
      setActiveTab('output')
    }, 1200)
  }

  const insertSymbol = useCallback((symbol: string) => {
    setCode(prev => prev + symbol)
  }, [])

  const loadPreset = useCallback((presetCode: string) => {
    setCode(presetCode)
    setHasRun(false)
  }, [])

  const cyanRgb = hexToRgb('#00d4ff')
  const purpleRgb = hexToRgb('#8b5cf6')

  return (
    <section id="equation-studio" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Equation Studio
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Create custom models with equations, differential equations, and scientific scripting
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
        >
          {/* Preset Equation Chips */}
          <motion.div variants={itemVariants} className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400/60" />
              <span className="text-xs font-medium text-white/40 uppercase tracking-wider">Preset Equations</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {presetEquations.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => loadPreset(preset.code)}
                  className="group relative px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 cursor-pointer"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'rgba(255,255,255,0.6)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.1)'
                    e.currentTarget.style.borderColor = 'rgba(0,212,255,0.3)'
                    e.currentTarget.style.color = '#00d4ff'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.04)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                    e.currentTarget.style.color = 'rgba(255,255,255,0.6)'
                  }}
                >
                  <span className="relative z-10">{preset.label}</span>
                  <div
                    className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: 'radial-gradient(ellipse at center, rgba(0,212,255,0.1) 0%, transparent 70%)',
                    }}
                  />
                </button>
              ))}
            </div>
          </motion.div>

          {/* Action Bar */}
          <motion.div variants={itemVariants} className="mb-4">
            <Card
              className="overflow-hidden"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: `rgba(${cyanRgb}, 0.12)`,
              }}
            >
              <CardContent className="p-3 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 mr-auto">
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-medium text-white/70">Equation Studio</span>
                  <Badge
                    variant="outline"
                    className="text-[10px] px-2 py-0.5 font-medium border-0"
                    style={{
                      backgroundColor: `rgba(${cyanRgb}, 0.1)`,
                      color: '#00d4ff',
                    }}
                  >
                    <Variable className="w-3 h-3 mr-1" />
                    4 Equations
                  </Badge>
                  <Badge
                    variant="outline"
                    className="text-[10px] px-2 py-0.5 font-medium border-0"
                    style={{
                      backgroundColor: `rgba(${purpleRgb}, 0.1)`,
                      color: '#8b5cf6',
                    }}
                  >
                    <FunctionSquare className="w-3 h-3 mr-1" />
                    1 Function
                  </Badge>
                  <Badge
                    variant="outline"
                    className="text-[10px] px-2 py-0.5 font-medium border-0 hidden sm:inline-flex"
                    style={{
                      backgroundColor: 'rgba(16,185,129,0.1)',
                      color: '#10b981',
                    }}
                  >
                    <Braces className="w-3 h-3 mr-1" />
                    Python
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    className="text-xs font-semibold gap-1.5 h-8 px-3 rounded-lg shadow-lg shadow-emerald-500/20"
                    style={{
                      backgroundColor: isRunning ? 'rgba(16,185,129,0.3)' : '#10b981',
                      color: '#fff',
                      border: 'none',
                    }}
                    onClick={handleRun}
                    disabled={isRunning}
                  >
                    {isRunning ? (
                      <div className="w-3.5 h-3.5 border-2 border-white/50 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                    {isRunning ? 'Running...' : 'Run'}
                  </Button>
                  <Button
                    size="sm"
                    className="text-xs font-semibold gap-1.5 h-8 px-3 rounded-lg"
                    style={{
                      backgroundColor: 'rgba(0,212,255,0.15)',
                      color: '#00d4ff',
                      border: '1px solid rgba(0,212,255,0.2)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#00d4ff'
                      e.currentTarget.style.color = '#000'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.15)'
                      e.currentTarget.style.color = '#00d4ff'
                    }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Validate
                  </Button>
                  <Button
                    size="sm"
                    className="text-xs font-semibold gap-1.5 h-8 px-3 rounded-lg"
                    style={{
                      backgroundColor: 'rgba(139,92,246,0.15)',
                      color: '#8b5cf6',
                      border: '1px solid rgba(139,92,246,0.2)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#8b5cf6'
                      e.currentTarget.style.color = '#fff'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(139,92,246,0.15)'
                      e.currentTarget.style.color = '#8b5cf6'
                    }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Main Editor Area */}
          <motion.div variants={itemVariants}>
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
              {/* Left: Main Editor + Preview */}
              <div className="space-y-4">
                <Card
                  className="overflow-hidden"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: `rgba(${cyanRgb}, 0.12)`,
                  }}
                >
                  <CardHeader className="pb-0 pt-3 px-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1.5">
                          <div className="w-3 h-3 rounded-full bg-red-500/60" />
                          <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                          <div className="w-3 h-3 rounded-full bg-green-500/60" />
                        </div>
                        <span className="text-xs text-white/40 ml-2 font-mono">equations.science</span>
                      </div>
                      <Tabs value={editorTab} onValueChange={setEditorTab}>
                        <TabsList className="bg-white/5 h-7 p-0.5">
                          <TabsTrigger
                            value="editor"
                            className="text-[10px] h-6 px-2.5 data-[state=active]:bg-cyan-500/15 data-[state=active]:text-cyan-400 text-white/40 gap-1"
                          >
                            <Code2 className="w-3 h-3" />
                            Editor
                          </TabsTrigger>
                          <TabsTrigger
                            value="preview"
                            className="text-[10px] h-6 px-2.5 data-[state=active]:bg-purple-500/15 data-[state=active]:text-purple-400 text-white/40 gap-1"
                          >
                            <Eye className="w-3 h-3" />
                            Preview
                          </TabsTrigger>
                        </TabsList>
                      </Tabs>
                    </div>
                  </CardHeader>

                  <AnimatePresence mode="wait">
                    {editorTab === 'editor' ? (
                      <motion.div
                        key="editor"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        {/* Math Symbols Toolbar */}
                        <div className="px-4 py-2 border-b border-white/5">
                          <div className="flex flex-wrap gap-1">
                            {mathSymbols.map((s) => (
                              <button
                                key={s.symbol}
                                onClick={() => insertSymbol(s.symbol)}
                                title={s.label}
                                className="w-7 h-7 rounded-md text-sm font-mono flex items-center justify-center transition-all duration-200 cursor-pointer"
                                style={{
                                  backgroundColor: 'rgba(255,255,255,0.03)',
                                  color: 'rgba(255,255,255,0.5)',
                                  border: '1px solid rgba(255,255,255,0.06)',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(0,212,255,0.1)'
                                  e.currentTarget.style.borderColor = 'rgba(0,212,255,0.25)'
                                  e.currentTarget.style.color = '#00d4ff'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.03)'
                                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                                  e.currentTarget.style.color = 'rgba(255,255,255,0.5)'
                                }}
                              >
                                {s.symbol}
                              </button>
                            ))}
                          </div>
                        </div>

                        <CardContent className="p-0">
                          <div className="flex relative">
                            {/* Line Numbers */}
                            <div className="flex flex-col items-end pr-3 pl-4 py-3 select-none bg-black/30 min-h-[400px] max-h-[500px] overflow-hidden border-r border-white/5">
                              {Array.from({ length: lineCount }, (_, i) => (
                                <span
                                  key={i + 1}
                                  className="text-xs font-mono leading-6 text-white/20"
                                >
                                  {i + 1}
                                </span>
                              ))}
                            </div>
                            {/* Syntax Highlighted Overlay + Textarea */}
                            <div className="relative flex-1">
                              {/* Highlighted background layer */}
                              <div
                                className="absolute inset-0 p-3 font-mono text-sm leading-6 pointer-events-none whitespace-pre overflow-hidden min-h-[400px] max-h-[500px]"
                                aria-hidden="true"
                              >
                                {code.split('\n').map((line, i) => (
                                  <div key={i} className="leading-6">
                                    {highlightLine(line)}
                                    {'\n'}
                                  </div>
                                ))}
                              </div>
                              {/* Transparent textarea on top */}
                              <textarea
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                className="relative z-10 w-full bg-transparent text-transparent font-mono text-sm leading-6 p-3 resize-none outline-none min-h-[400px] max-h-[500px] caret-cyan-400 selection:bg-cyan-400/30"
                                spellCheck={false}
                              />
                            </div>
                          </div>
                        </CardContent>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="preview"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <CardContent className="p-4">
                          <div className="min-h-[400px] max-h-[500px] overflow-y-auto space-y-4">
                            {code.split('\n').reduce<{ lines: string[]; current: string[] }>((acc, line) => {
                              if (line.trim().startsWith('#') && acc.current.length === 0) {
                                return acc
                              }
                              if (line.trim() === '' && acc.current.length > 0) {
                                acc.lines.push(acc.current.join('\n'))
                                acc.current = []
                              } else if (line.trim() !== '') {
                                acc.current.push(line)
                              }
                              return acc
                            }, { lines: [], current: [] }).lines.length === 0 && code.split('\n').filter(l => !l.trim().startsWith('#') && l.trim()).length > 0
                              ? (() => {
                                  const eqBlocks: { title: string; equation: string }[] = []
                                  let currentTitle = ''
                                  code.split('\n').forEach(line => {
                                    if (line.trim().startsWith('#')) {
                                      currentTitle = line.replace(/^#\s*/, '')
                                    } else if (line.trim()) {
                                      eqBlocks.push({ title: currentTitle, equation: line })
                                      currentTitle = ''
                                    }
                                  })
                                  return eqBlocks.map((block, idx) => (
                                    <motion.div
                                      key={idx}
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: idx * 0.1 }}
                                      className="bg-white/5 rounded-lg p-4 border border-white/5"
                                    >
                                      {block.title && (
                                        <span className="text-[10px] text-white/30 font-mono block mb-2 uppercase tracking-wider">
                                          {block.title}
                                        </span>
                                      )}
                                      <div className="text-center py-2">
                                        <span className="text-lg font-light font-mono" style={{
                                          color: idx % 3 === 0 ? '#00d4ff' : idx % 3 === 1 ? '#8b5cf6' : '#ec4899'
                                        }}>
                                          {block.equation}
                                        </span>
                                      </div>
                                    </motion.div>
                                  ))
                                })()
                              : null
                            }
                            <div className="text-center py-8">
                              <Eye className="w-6 h-6 text-white/10 mx-auto mb-2" />
                              <p className="text-xs text-white/20">Equation preview renders formatted output</p>
                            </div>
                          </div>
                        </CardContent>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>

                {/* Output / Results Area */}
                <Card
                  className="overflow-hidden"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: `rgba(${purpleRgb}, 0.12)`,
                  }}
                >
                  <CardHeader className="pb-0 pt-3 px-4">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-emerald-400/60" />
                      <span className="text-xs font-medium text-white/50">Simulation Output</span>
                      {hasRun && (
                        <Badge
                          className="text-[9px] px-1.5 py-0 border-0 font-mono"
                          style={{
                            backgroundColor: 'rgba(16,185,129,0.1)',
                            color: '#10b981',
                          }}
                        >
                          SUCCESS
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="bg-black/40 rounded-lg p-4 min-h-[140px] max-h-[200px] overflow-y-auto border border-white/5">
                      {isRunning ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                            <span className="text-xs text-cyan-400 font-mono">Compiling equations...</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                            <span className="text-xs text-purple-400 font-mono">Linking dependencies...</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                            <span className="text-xs text-emerald-400/50 font-mono">Allocating GPU resources...</span>
                          </div>
                        </div>
                      ) : hasRun ? (
                        <div className="space-y-2">
                          {/* Validation checks */}
                          {validationResults.map((result, idx) => (
                            <motion.div
                              key={result.label}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              className="flex items-center gap-2"
                            >
                              <div className="w-4 h-4 rounded-full flex items-center justify-center bg-emerald-500/15">
                                <Check className="w-2.5 h-2.5 text-emerald-400" />
                              </div>
                              <span className="text-xs text-white/60 font-mono">{result.label}</span>
                            </motion.div>
                          ))}
                          <div className="border-t border-white/5 mt-2 pt-2">
                            <div className="flex items-center gap-1.5">
                              <Zap className="w-3 h-3 text-amber-400" />
                              <span className="text-[10px] font-mono text-amber-400">4 equations compiled in 0.042s</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                          <Terminal className="w-6 h-6 text-white/10 mb-2" />
                          <p className="text-xs text-white/25 font-mono">
                            Press <span className="text-emerald-400/50">Run</span> to compile and execute equations
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Simulation Results Grid */}
                    {hasRun && !isRunning && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2"
                      >
                        {simulationOutputs.map((output, idx) => (
                          <motion.div
                            key={output.label}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.4 + idx * 0.08 }}
                            className="rounded-lg px-3 py-2 border border-white/5"
                            style={{ backgroundColor: `rgba(${hexToRgb(output.color)}, 0.04)` }}
                          >
                            <span className="text-[9px] text-white/30 font-mono block">{output.label}</span>
                            <div className="flex items-baseline gap-1.5 mt-0.5">
                              <span className="text-sm font-semibold font-mono" style={{ color: output.color }}>
                                {output.value}
                              </span>
                              <span className="text-[9px] text-white/25 font-mono">{output.unit}</span>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right: Variables Sidebar */}
              <Card
                className="overflow-hidden h-fit"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  backdropFilter: 'blur(12px)',
                  borderColor: `rgba(${purpleRgb}, 0.12)`,
                }}
              >
                <CardHeader className="pb-2 pt-3 px-4">
                  <div className="flex items-center gap-2">
                    <Variable className="w-3.5 h-3.5 text-purple-400/70" />
                    <span className="text-xs font-medium text-white/50">Variables</span>
                    <Badge
                      className="text-[9px] px-1.5 py-0 border-0 ml-auto"
                      style={{
                        backgroundColor: `rgba(${purpleRgb}, 0.1)`,
                        color: '#8b5cf6',
                      }}
                    >
                      {extractedVariables.length}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="px-3 pb-3">
                  <div className="space-y-1.5">
                    {extractedVariables.map((v, idx) => {
                      const rgb = hexToRgb(v.color)
                      return (
                        <motion.div
                          key={v.name}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.04 }}
                          className="flex items-center gap-2 rounded-md px-2.5 py-1.5 transition-colors duration-200 hover:bg-white/5 group cursor-default"
                        >
                          <div
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: v.color }}
                          />
                          <span
                            className="text-xs font-mono font-bold"
                            style={{ color: v.color }}
                          >
                            {v.name}
                          </span>
                          <Badge
                            variant="outline"
                            className="text-[8px] px-1 py-0 border-0 ml-auto shrink-0"
                            style={{
                              backgroundColor: `rgba(${rgb}, 0.08)`,
                              color: `${v.color}99`,
                            }}
                          >
                            {v.type}
                          </Badge>
                          <ChevronRight className="w-3 h-3 text-white/0 group-hover:text-white/30 transition-colors shrink-0" />
                        </motion.div>
                      )
                    })}
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-3 pt-3 border-t border-white/5 space-y-1.5">
                    <button
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-white/40 transition-colors hover:bg-white/5 hover:text-white/60 cursor-pointer"
                    >
                      <ArrowRight className="w-3 h-3" />
                      Extract variables
                    </button>
                    <button
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-white/40 transition-colors hover:bg-white/5 hover:text-white/60 cursor-pointer"
                    >
                      <AlertCircle className="w-3 h-3" />
                      Check constraints
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
