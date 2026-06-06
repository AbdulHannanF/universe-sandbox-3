'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  FileText,
  BarChart3,
  Download,
  Share2,
  CheckCircle2,
  Table,
  LineChart,
  PieChart,
  FileCode,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const reportTypes = [
  {
    id: 'research-paper',
    name: 'Research Paper',
    icon: FileText,
    color: '#00d4ff',
    description: 'Publication-ready scientific paper with methodology, results, and citations',
  },
  {
    id: 'technical-report',
    name: 'Technical Report',
    icon: BarChart3,
    color: '#8b5cf6',
    description: 'Detailed technical analysis with equations, parameters, and error estimates',
  },
  {
    id: 'data-export',
    name: 'Data Export',
    icon: Table,
    color: '#10b981',
    description: 'Raw simulation data in CSV, JSON, or HDF5 format for further analysis',
  },
  {
    id: 'graphs-charts',
    name: 'Visual Report',
    icon: LineChart,
    color: '#f59e0b',
    description: 'Interactive graphs, charts, and data visualizations',
  },
]

const sampleCharts = [
  { type: 'Orbital Trajectory', icon: LineChart, color: '#00d4ff' },
  { type: 'Energy Distribution', icon: PieChart, color: '#8b5cf6' },
  { type: 'Time Series Analysis', icon: BarChart3, color: '#10b981' },
  { type: 'Parameter Sensitivity', icon: LineChart, color: '#f59e0b' },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
}

function hexToRgb(hex: string): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  return `${r}, ${g}, ${b}`
}

export function ReportGenerator() {
  const [generating, setGenerating] = useState<string | null>(null)
  const [generated, setGenerated] = useState<string[]>([])

  const handleGenerate = (id: string) => {
    setGenerating(id)
    setTimeout(() => {
      setGenerating(null)
      setGenerated((prev) => [...prev, id])
    }, 2000)
  }

  return (
    <section className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Scientific Report Generator
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Automatically create research papers, technical reports, and data exports
          </p>
        </motion.div>

        {/* Report type cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12"
        >
          {reportTypes.map((type) => {
            const Icon = type.icon
            const rgb = hexToRgb(type.color)
            const isGenerating = generating === type.id
            const isGenerated = generated.includes(type.id)

            return (
              <motion.div key={type.id} variants={itemVariants} whileHover={{ y: -4 }} className="group">
                <Card
                  className="relative overflow-hidden h-full transition-all duration-300"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: `rgba(${rgb}, 0.15)`,
                  }}
                >
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${type.color}, transparent)`,
                    }}
                  />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.08) 0%, transparent 70%)`,
                    }}
                  />

                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                        style={{ backgroundColor: `rgba(${rgb}, 0.15)` }}
                      >
                        <Icon className="w-5 h-5" style={{ color: type.color }} />
                      </div>
                      <CardTitle className="text-sm font-semibold" style={{ color: type.color }}>
                        {type.name}
                      </CardTitle>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-xs text-white/50 leading-relaxed">{type.description}</p>

                    <Button
                      size="sm"
                      className="w-full text-xs font-medium transition-all duration-200 border-0"
                      style={
                        isGenerated
                          ? { backgroundColor: '#10b981', color: '#fff' }
                          : isGenerating
                            ? { backgroundColor: `rgba(${rgb}, 0.15)`, color: type.color }
                            : { backgroundColor: `rgba(${rgb}, 0.1)`, color: type.color }
                      }
                      onClick={() => handleGenerate(type.id)}
                      disabled={isGenerating || isGenerated}
                    >
                      {isGenerated ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                          Generated
                        </>
                      ) : isGenerating ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            className="w-3.5 h-3.5 mr-1.5 border-2 border-current border-t-transparent rounded-full"
                          />
                          Generating...
                        </>
                      ) : (
                        <>
                          <FileCode className="w-3.5 h-3.5 mr-1.5" />
                          Generate
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Sample charts and export options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Sample visualizations */}
          <Card
            className="overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(0, 212, 255, 0.1)',
            }}
          >
            <CardHeader>
              <CardTitle className="text-base font-semibold text-white/80 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                Available Visualizations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {sampleCharts.map((chart) => {
                  const ChartIcon = chart.icon
                  return (
                    <div
                      key={chart.type}
                      className="flex items-center gap-2 p-3 rounded-lg transition-all duration-200 hover:scale-[1.02]"
                      style={{ backgroundColor: `rgba(${hexToRgb(chart.color)}, 0.08)` }}
                    >
                      <ChartIcon className="w-4 h-4 shrink-0" style={{ color: chart.color }} />
                      <span className="text-xs text-white/70 font-medium">{chart.type}</span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Export & Share */}
          <Card
            className="overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(139, 92, 246, 0.1)',
            }}
          >
            <CardHeader>
              <CardTitle className="text-base font-semibold text-white/80 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-purple-400" />
                Reproducible Workflows
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-white/50 leading-relaxed">
                Every generated report includes full reproducibility data: simulation parameters, random seeds, software versions, and step-by-step methodology.
              </p>
              <div className="flex flex-wrap gap-2">
                {['PDF', 'LaTeX', 'Jupyter', 'Markdown', 'JSON', 'CSV'].map((fmt) => (
                  <Badge
                    key={fmt}
                    variant="outline"
                    className="text-[10px] px-2 py-0.5 border-0"
                    style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}
                  >
                    {fmt}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  size="sm"
                  className="text-xs font-medium border-0"
                  style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6' }}
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Export All
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs font-medium border-0"
                  style={{ backgroundColor: 'rgba(0, 212, 255, 0.1)', color: '#00d4ff' }}
                >
                  <Share2 className="w-3.5 h-3.5 mr-1.5" />
                  Share Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
