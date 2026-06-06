'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
  Eye,
  Clock,
  Sparkles,
  ArrowRight,
  BookOpen,
  Code2,
  Presentation,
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
    format: 'PDF / LaTeX',
    pages: '8-12',
    sections: ['Abstract', 'Methods', 'Results', 'Discussion', 'References'],
  },
  {
    id: 'technical-report',
    name: 'Technical Report',
    icon: BarChart3,
    color: '#8b5cf6',
    description: 'Detailed technical analysis with equations, parameters, and error estimates',
    format: 'PDF / Markdown',
    pages: '15-25',
    sections: ['Parameters', 'Equations', 'Validation', 'Appendix'],
  },
  {
    id: 'data-export',
    name: 'Data Export',
    icon: Table,
    color: '#10b981',
    description: 'Raw simulation data in CSV, JSON, or HDF5 format for further analysis',
    format: 'CSV / JSON / HDF5',
    pages: 'N/A',
    sections: ['Raw Data', 'Metadata', 'Schema'],
  },
  {
    id: 'visual-report',
    name: 'Visual Report',
    icon: Presentation,
    color: '#f59e0b',
    description: 'Interactive presentation with graphs, charts, and data visualizations',
    format: 'HTML / PPTX',
    pages: '10-15',
    sections: ['Slides', 'Charts', 'Animations'],
  },
]

const sampleCharts = [
  { type: 'Orbital Trajectory', icon: LineChart, color: '#00d4ff', description: '3D orbital paths with time evolution' },
  { type: 'Energy Distribution', icon: PieChart, color: '#8b5cf6', description: 'Energy breakdown across components' },
  { type: 'Time Series Analysis', icon: BarChart3, color: '#10b981', description: 'Temporal evolution of key parameters' },
  { type: 'Parameter Sensitivity', icon: LineChart, color: '#f59e0b', description: 'Sensitivity analysis heatmaps' },
]

const recentReports = [
  { name: 'Black Hole Merger Analysis', type: 'Research Paper', date: '2 hours ago', format: 'PDF', color: '#00d4ff' },
  { name: 'Fusion Plasma Stability', type: 'Technical Report', date: '5 hours ago', format: 'Markdown', color: '#8b5cf6' },
  { name: 'Climate Simulation Data', type: 'Data Export', date: '1 day ago', format: 'CSV', color: '#10b981' },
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

// Mini report preview mockup
function ReportPreview({ type, color }: { type: string; color: string }) {
  const rgb = hexToRgb(color)
  return (
    <div
      className="relative rounded-lg overflow-hidden border"
      style={{
        backgroundColor: `rgba(${rgb}, 0.03)`,
        borderColor: `rgba(${rgb}, 0.15)`,
        aspectRatio: '3/4',
      }}
    >
      {/* Simulated document lines */}
      <div className="p-3 space-y-2">
        <div
          className="h-2 w-3/4 rounded-full"
          style={{ backgroundColor: `rgba(${rgb}, 0.25)` }}
        />
        <div
          className="h-1.5 w-1/2 rounded-full"
          style={{ backgroundColor: `rgba(${rgb}, 0.15)` }}
        />
        <div className="h-px w-full my-2" style={{ backgroundColor: `rgba(${rgb}, 0.15)` }} />
        {[0.9, 0.7, 0.85, 0.6, 0.8].map((w, i) => (
          <div
            key={i}
            className="h-1 rounded-full"
            style={{
              width: `${w * 100}%`,
              backgroundColor: `rgba(${rgb}, 0.1)`,
            }}
          />
        ))}
        {/* Simulated chart */}
        <div
          className="mt-2 h-12 rounded-md flex items-end gap-1 px-2 pb-1"
          style={{ backgroundColor: `rgba(${rgb}, 0.05)` }}
        >
          {[40, 65, 50, 80, 55, 70, 45].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-sm"
              style={{
                height: `${h}%`,
                backgroundColor: `rgba(${rgb}, ${0.2 + i * 0.05})`,
              }}
            />
          ))}
        </div>
        {[0.85, 0.65, 0.75].map((w, i) => (
          <div
            key={`b${i}`}
            className="h-1 rounded-full"
            style={{
              width: `${w * 100}%`,
              backgroundColor: `rgba(${rgb}, 0.1)`,
            }}
          />
        ))}
      </div>
    </div>
  )
}

export function ReportGenerator() {
  const [generating, setGenerating] = useState<string | null>(null)
  const [generated, setGenerated] = useState<string[]>([])
  const [previewType, setPreviewType] = useState<string | null>(null)

  const handleGenerate = (id: string) => {
    setGenerating(id)
    setTimeout(() => {
      setGenerating(null)
      setGenerated((prev) => [...prev, id])
    }, 2000)
  }

  const selectedType = reportTypes.find((t) => t.id === previewType)

  return (
    <section id="reports" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black pointer-events-none" />
      {/* Ambient glow */}
      <div
        className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none opacity-15"
        style={{
          background: 'radial-gradient(circle, rgba(0,212,255,0.15) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <BookOpen className="w-6 h-6 text-cyan-400" />
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Scientific Report Generator
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Automatically create research papers, technical reports, and data exports from any simulation
          </p>
        </motion.div>

        {/* Report type cards - Enhanced */}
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
            const isPreview = previewType === type.id

            return (
              <motion.div key={type.id} variants={itemVariants} whileHover={{ y: -6 }} className="group">
                <Card
                  className="relative overflow-hidden h-full transition-all duration-300 cursor-pointer"
                  style={{
                    backgroundColor: isPreview ? `rgba(${rgb}, 0.06)` : 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: isPreview ? `rgba(${rgb}, 0.35)` : `rgba(${rgb}, 0.15)`,
                    boxShadow: isPreview ? `0 0 25px -5px rgba(${rgb}, 0.2)` : 'none',
                  }}
                  onClick={() => setPreviewType(isPreview ? null : type.id)}
                >
                  {/* Top accent */}
                  <div
                    className="absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${type.color}, transparent)`,
                      opacity: isPreview ? 1 : 0.6,
                    }}
                  />
                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.1) 0%, transparent 70%)`,
                    }}
                  />

                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                        style={{
                          backgroundColor: `rgba(${rgb}, 0.15)`,
                          boxShadow: isPreview ? `0 0 15px rgba(${rgb}, 0.2)` : 'none',
                        }}
                      >
                        <Icon className="w-5 h-5" style={{ color: type.color }} />
                      </div>
                      <div>
                        <CardTitle className="text-sm font-semibold" style={{ color: type.color }}>
                          {type.name}
                        </CardTitle>
                        <span className="text-[10px] text-white/30 font-medium">{type.format}</span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-xs text-white/50 leading-relaxed">{type.description}</p>

                    {/* Sections list */}
                    <div className="flex flex-wrap gap-1.5">
                      {type.sections.map((section) => (
                        <Badge
                          key={section}
                          variant="outline"
                          className="text-[9px] px-1.5 py-0 h-4 font-medium border-0"
                          style={{ backgroundColor: `rgba(${rgb}, 0.08)`, color: `rgba(${rgb}, 0.7)` }}
                        >
                          {section}
                        </Badge>
                      ))}
                    </div>

                    {/* Info row */}
                    <div className="flex items-center justify-between text-[10px] text-white/30">
                      <span className="flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        {type.pages} pages
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        Preview
                      </span>
                    </div>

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
                      onClick={(e) => {
                        e.stopPropagation()
                        handleGenerate(type.id)
                      }}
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
                          <Sparkles className="w-3.5 h-3.5 mr-1.5" />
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

        {/* Preview Panel + Charts + Export */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Report Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Card
              className="h-full overflow-hidden"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: selectedType ? `rgba(${hexToRgb(selectedType.color)}, 0.15)` : 'rgba(0, 212, 255, 0.1)',
              }}
            >
              <CardHeader>
                <CardTitle className="text-base font-semibold text-white/80 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-cyan-400" />
                  Document Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <AnimatePresence mode="wait">
                  {selectedType ? (
                    <motion.div
                      key={selectedType.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ReportPreview type={selectedType.id} color={selectedType.color} />
                      <div className="mt-3 text-center">
                        <p className="text-xs font-semibold text-white/70">{selectedType.name}</p>
                        <p className="text-[10px] text-white/40 mt-1">{selectedType.sections.join(' • ')}</p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-8"
                    >
                      <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,212,255,0.08)' }}>
                        <FileText className="w-6 h-6 text-cyan-400/40" />
                      </div>
                      <p className="text-xs text-white/30">Click a report type above to preview</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>

          {/* Available Visualizations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card
              className="h-full overflow-hidden"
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
                <div className="grid grid-cols-1 gap-3">
                  {sampleCharts.map((chart) => {
                    const ChartIcon = chart.icon
                    const rgb = hexToRgb(chart.color)
                    return (
                      <motion.div
                        key={chart.type}
                        className="flex items-center gap-3 p-3 rounded-lg transition-all duration-200 hover:scale-[1.02] cursor-pointer group"
                        style={{ backgroundColor: `rgba(${rgb}, 0.06)` }}
                        whileHover={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
                      >
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                          style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
                        >
                          <ChartIcon className="w-4 h-4" style={{ color: chart.color }} />
                        </div>
                        <div>
                          <span className="text-xs text-white/80 font-medium block">{chart.type}</span>
                          <span className="text-[10px] text-white/40">{chart.description}</span>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Export & Recent */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Card
              className="h-full overflow-hidden"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: 'rgba(139, 92, 246, 0.1)',
              }}
            >
              <CardHeader>
                <CardTitle className="text-base font-semibold text-white/80 flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-purple-400" />
                  Export & Recent
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Format badges */}
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-wider mb-2">Export Formats</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { fmt: 'PDF', color: '#ef4444' },
                      { fmt: 'LaTeX', color: '#00d4ff' },
                      { fmt: 'Jupyter', color: '#f59e0b' },
                      { fmt: 'Markdown', color: '#8b5cf6' },
                      { fmt: 'JSON', color: '#10b981' },
                      { fmt: 'CSV', color: '#ff6b35' },
                    ].map(({ fmt, color }) => (
                      <Badge
                        key={fmt}
                        variant="outline"
                        className="text-[10px] px-2.5 py-0.5 border-0 font-medium transition-all duration-200 hover:scale-105 cursor-default"
                        style={{ backgroundColor: `rgba(${hexToRgb(color)}, 0.1)`, color }}
                      >
                        {fmt}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Recent reports */}
                <div>
                  <p className="text-[10px] text-white/30 uppercase tracking-wider mb-2">Recent Reports</p>
                  <div className="space-y-2 max-h-36 overflow-y-auto custom-scrollbar">
                    {recentReports.map((report) => {
                      const rgb = hexToRgb(report.color)
                      return (
                        <div
                          key={report.name}
                          className="flex items-center gap-2.5 p-2 rounded-lg transition-colors duration-200 hover:bg-white/[0.03]"
                        >
                          <div
                            className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `rgba(${rgb}, 0.1)` }}
                          >
                            <FileCode className="w-3.5 h-3.5" style={{ color: report.color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] text-white/70 font-medium truncate">{report.name}</p>
                            <p className="text-[9px] text-white/30">{report.type} · {report.date}</p>
                          </div>
                          <Badge
                            variant="outline"
                            className="text-[8px] px-1.5 py-0 h-4 border-0"
                            style={{ backgroundColor: `rgba(${rgb}, 0.08)`, color: report.color }}
                          >
                            {report.format}
                          </Badge>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    className="flex-1 text-xs font-medium border-0 transition-all duration-300"
                    style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6' }}
                  >
                    <Download className="w-3.5 h-3.5 mr-1.5" />
                    Export All
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 text-xs font-medium border-0 transition-all duration-300"
                    style={{ backgroundColor: 'rgba(0, 212, 255, 0.1)', color: '#00d4ff' }}
                  >
                    <Share2 className="w-3.5 h-3.5 mr-1.5" />
                    Share
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
