'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Code2,
  Play,
  Check,
  Download,
  Variable,
  FunctionSquare,
  Braces,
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

interface ValidationResult {
  label: string
  passed: boolean
}

export function EquationStudio() {
  const [code, setCode] = useState(defaultCode)
  const [isRunning, setIsRunning] = useState(false)
  const [hasRun, setHasRun] = useState(false)
  const [activeTab, setActiveTab] = useState('editor')

  const lineCount = useMemo(() => code.split('\n').length, [code])

  const validationResults: ValidationResult[] = [
    { label: '4 equations validated', passed: true },
    { label: 'Type checking passed', passed: true },
    { label: 'Dependencies resolved', passed: true },
  ]

  const handleRun = () => {
    setIsRunning(true)
    setTimeout(() => {
      setIsRunning(false)
      setHasRun(true)
    }, 1200)
  }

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
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium border-0 gap-1.5"
                    style={{
                      backgroundColor: 'rgba(16,185,129,0.1)',
                      color: '#10b981',
                    }}
                    onClick={handleRun}
                    disabled={isRunning}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#10b981'
                      e.currentTarget.style.color = '#fff'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(16,185,129,0.1)'
                      e.currentTarget.style.color = '#10b981'
                    }}
                  >
                    <Play className="w-3.5 h-3.5" />
                    {isRunning ? 'Running...' : 'Run'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium border-0 gap-1.5"
                    style={{
                      backgroundColor: `rgba(${cyanRgb}, 0.08)`,
                      color: '#00d4ff',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#00d4ff'
                      e.currentTarget.style.color = '#fff'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = `rgba(${cyanRgb}, 0.08)`
                      e.currentTarget.style.color = '#00d4ff'
                    }}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Validate
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-medium border-0 gap-1.5"
                    style={{
                      backgroundColor: `rgba(${purpleRgb}, 0.08)`,
                      color: '#8b5cf6',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#8b5cf6'
                      e.currentTarget.style.color = '#fff'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = `rgba(${purpleRgb}, 0.08)`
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

          {/* Split Panel View */}
          <motion.div variants={itemVariants}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Left: Code Editor */}
              <Card
                className="overflow-hidden"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  backdropFilter: 'blur(12px)',
                  borderColor: `rgba(${cyanRgb}, 0.12)`,
                }}
              >
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-red-500/60" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                      <div className="w-3 h-3 rounded-full bg-green-500/60" />
                    </div>
                    <span className="text-xs text-white/40 ml-2 font-mono">equations.science</span>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="flex">
                    {/* Line Numbers */}
                    <div className="flex flex-col items-end pr-3 pl-4 py-3 select-none bg-black/30 min-h-[400px] max-h-[500px]">
                      {Array.from({ length: lineCount }, (_, i) => (
                        <span
                          key={i + 1}
                          className="text-xs font-mono leading-6 text-white/20"
                        >
                          {i + 1}
                        </span>
                      ))}
                    </div>
                    {/* Editor */}
                    <textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="flex-1 bg-black/20 text-white/90 font-mono text-sm leading-6 p-3 resize-none outline-none min-h-[400px] max-h-[500px] w-full caret-cyan-400 selection:bg-cyan-400/20"
                      spellCheck={false}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Right: Output Panel */}
              <Card
                className="overflow-hidden"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  backdropFilter: 'blur(12px)',
                  borderColor: `rgba(${purpleRgb}, 0.12)`,
                }}
              >
                <CardHeader className="pb-2 pt-4 px-4">
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="bg-white/5 h-8 p-0.5">
                      <TabsTrigger
                        value="editor"
                        className="text-xs data-[state=active]:bg-white/10 data-[state=active]:text-white"
                      >
                        Output
                      </TabsTrigger>
                      <TabsTrigger
                        value="preview"
                        className="text-xs data-[state=active]:bg-white/10 data-[state=active]:text-white"
                      >
                        Preview
                      </TabsTrigger>
                      <TabsTrigger
                        value="variables"
                        className="text-xs data-[state=active]:bg-white/10 data-[state=active]:text-white"
                      >
                        Variables
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsContent value="editor" className="mt-0">
                      <div className="bg-black/30 rounded-lg p-4 min-h-[360px] max-h-[460px] overflow-y-auto">
                        {isRunning ? (
                          <div className="flex items-center gap-3 py-4">
                            <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                            <span className="text-sm text-cyan-400 font-mono">Compiling equations...</span>
                          </div>
                        ) : hasRun ? (
                          <div className="space-y-3">
                            {validationResults.map((result, idx) => (
                              <motion.div
                                key={result.label}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.15 }}
                                className="flex items-center gap-2"
                              >
                                <div className="w-5 h-5 rounded-full flex items-center justify-center bg-emerald-500/15">
                                  <Check className="w-3 h-3 text-emerald-400" />
                                </div>
                                <span className="text-sm text-white/80 font-mono">
                                  {result.label}
                                </span>
                              </motion.div>
                            ))}
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.5 }}
                              className="mt-4 pt-4 border-t border-white/5"
                            >
                              <div className="flex items-center gap-2 mb-3">
                                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                <span className="text-xs font-mono text-emerald-400">
                                  Ready for simulation integration
                                </span>
                              </div>
                              {/* Rendered equations preview */}
                              <div className="space-y-2 mt-3">
                                <div className="bg-white/5 rounded px-3 py-2">
                                  <span className="text-[10px] text-white/30 font-mono block mb-1">Schwarzschild Radius</span>
                                  <span className="text-sm text-cyan-400 font-mono">r_s = 2GM / c²</span>
                                </div>
                                <div className="bg-white/5 rounded px-3 py-2">
                                  <span className="text-[10px] text-white/30 font-mono block mb-1">Drake Equation</span>
                                  <span className="text-sm text-purple-400 font-mono">N = R* × f_p × n_e × f_l × f_i × f_c × L</span>
                                </div>
                                <div className="bg-white/5 rounded px-3 py-2">
                                  <span className="text-[10px] text-white/30 font-mono block mb-1">Navier-Stokes</span>
                                  <span className="text-sm text-pink-400 font-mono">ρ(∂v/∂t + v·∇v) = -∇p + μ∇²v + f</span>
                                </div>
                                <div className="bg-white/5 rounded px-3 py-2">
                                  <span className="text-[10px] text-white/30 font-mono block mb-1">Python Function</span>
                                  <span className="text-sm text-emerald-400 font-mono">orbital_velocity(M, r) → √(GM/r)</span>
                                </div>
                              </div>
                            </motion.div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-16 text-center">
                            <Play className="w-8 h-8 text-white/15 mb-3" />
                            <p className="text-sm text-white/30 font-mono">
                              Press &quot;Run&quot; to validate and compile equations
                            </p>
                          </div>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value="preview" className="mt-0">
                      <div className="bg-black/30 rounded-lg p-4 min-h-[360px] max-h-[460px]">
                        <div className="space-y-3">
                          <div className="bg-white/5 rounded-lg p-4">
                            <span className="text-[10px] text-white/30 font-mono block mb-2">SCHWARZSCHILD RADIUS</span>
                            <div className="text-center py-3">
                              <span className="text-2xl font-light text-cyan-400 font-mono">r_s = 2GM / c²</span>
                            </div>
                            <div className="flex justify-center gap-4 mt-2">
                              <span className="text-xs text-white/40 font-mono">G = 6.674×10⁻¹¹ m³/(kg·s²)</span>
                            </div>
                          </div>
                          <div className="bg-white/5 rounded-lg p-4">
                            <span className="text-[10px] text-white/30 font-mono block mb-2">DRAKE EQUATION</span>
                            <div className="text-center py-3">
                              <span className="text-xl font-light text-purple-400 font-mono">N = R* × f_p × n_e × f_l × f_i × f_c × L</span>
                            </div>
                          </div>
                          <div className="bg-white/5 rounded-lg p-4">
                            <span className="text-[10px] text-white/30 font-mono block mb-2">NAVIER-STOKES</span>
                            <div className="text-center py-3">
                              <span className="text-lg font-light text-pink-400 font-mono">ρ(∂v/∂t + v·∇v) = -∇p + μ∇²v + f</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="variables" className="mt-0">
                      <div className="bg-black/30 rounded-lg p-4 min-h-[360px] max-h-[460px]">
                        <div className="space-y-2">
                          {[
                            { name: 'r_s', type: 'Length', value: '2GM/c²', color: '#00d4ff' },
                            { name: 'G', type: 'Constant', value: '6.674×10⁻¹¹', color: '#10b981' },
                            { name: 'c', type: 'Constant', value: '2.998×10⁸ m/s', color: '#10b981' },
                            { name: 'M', type: 'Mass', value: 'Input param', color: '#f59e0b' },
                            { name: 'N', type: 'Integer', value: 'Drake result', color: '#8b5cf6' },
                            { name: 'R*', type: 'Rate', value: 'Star formation', color: '#8b5cf6' },
                            { name: 'ρ', type: 'Density', value: 'Fluid density', color: '#ec4899' },
                            { name: 'v', type: 'Vector', value: 'Velocity field', color: '#ec4899' },
                            { name: 'μ', type: 'Viscosity', value: 'Dynamic', color: '#ec4899' },
                          ].map((v) => {
                            const rgb = hexToRgb(v.color)
                            return (
                              <div
                                key={v.name}
                                className="flex items-center justify-between bg-white/5 rounded px-3 py-2"
                              >
                                <div className="flex items-center gap-2">
                                  <span
                                    className="text-xs font-mono font-bold"
                                    style={{ color: v.color }}
                                  >
                                    {v.name}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className="text-[9px] px-1.5 py-0 border-0"
                                    style={{
                                      backgroundColor: `rgba(${rgb}, 0.1)`,
                                      color: v.color,
                                    }}
                                  >
                                    {v.type}
                                  </Badge>
                                </div>
                                <span className="text-xs text-white/40 font-mono">{v.value}</span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
