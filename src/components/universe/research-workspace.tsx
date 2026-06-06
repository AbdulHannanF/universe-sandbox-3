'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  FileUp,
  FileText,
  Database,
  Globe,
  Telescope,
  Upload,
  Clock,
  File,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface DataSource {
  id: string
  name: string
  icon: React.ElementType
  color: string
  description: string
  action: string
}

interface RecentUpload {
  name: string
  size: string
  timeAgo: string
  type: string
}

const dataSources: DataSource[] = [
  {
    id: 'papers',
    name: 'Research Papers',
    icon: FileText,
    color: '#00d4ff',
    description: 'Upload and analyze scientific papers',
    action: 'Upload',
  },
  {
    id: 'datasets',
    name: 'Datasets',
    icon: Database,
    color: '#8b5cf6',
    description: 'Import CSV and structured data',
    action: 'Import',
  },
  {
    id: 'dbs',
    name: 'Scientific DBs',
    icon: Globe,
    color: '#10b981',
    description: 'Connect to external databases',
    action: 'Connect',
  },
  {
    id: 'observations',
    name: 'Observations',
    icon: Telescope,
    color: '#f59e0b',
    description: 'Input experimental results',
    action: 'Input',
  },
]

const recentUploads: RecentUpload[] = [
  {
    name: 'stellar_evolution_2024.pdf',
    size: '2.4 MB',
    timeAgo: '2h ago',
    type: 'PDF',
  },
  {
    name: 'dark_matter_simulations.csv',
    size: '156 KB',
    timeAgo: '5h ago',
    type: 'CSV',
  },
  {
    name: 'fusion_reactor_data.json',
    size: '890 KB',
    timeAgo: '1d ago',
    type: 'JSON',
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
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

function getFileTypeColor(type: string): string {
  switch (type) {
    case 'PDF':
      return '#ef4444'
    case 'CSV':
      return '#10b981'
    case 'JSON':
      return '#f59e0b'
    default:
      return '#00d4ff'
  }
}

export function ResearchWorkspace() {
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    // In a real app, we would handle file upload here
  }

  return (
    <section id="workspace" className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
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
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
              Research Workspace
            </span>
          </h2>
          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto">
            Upload research papers, datasets, and experimental observations
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="space-y-6"
        >
          {/* Drag and Drop Upload Area */}
          <motion.div variants={cardVariants}>
            <Card
              className="overflow-hidden transition-all duration-300"
              style={{
                backgroundColor: isDragOver ? 'rgba(0,212,255,0.06)' : 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: isDragOver ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.08)',
                borderStyle: 'dashed',
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <CardContent className="p-8 sm:p-12 flex flex-col items-center justify-center text-center">
                <motion.div
                  animate={isDragOver ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mb-4"
                >
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300"
                    style={{
                      backgroundColor: isDragOver ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.05)',
                    }}
                  >
                    <FileUp
                      className={`w-8 h-8 transition-colors duration-300 ${isDragOver ? 'text-cyan-400' : 'text-white/30'}`}
                    />
                  </div>
                </motion.div>
                <p className="text-base font-medium text-white/70 mb-2">
                  Drop files here or click to upload
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                  {['PDF', 'CSV', 'JSON', 'Datasets'].map((fmt) => (
                    <Badge
                      key={fmt}
                      variant="outline"
                      className="text-[10px] px-2 py-0.5 font-medium border-0"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        color: 'rgba(255,255,255,0.4)',
                      }}
                    >
                      {fmt}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Data Source Cards */}
          <motion.div
            variants={containerVariants}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {dataSources.map((source) => {
              const Icon = source.icon
              const rgb = hexToRgb(source.color)

              return (
                <motion.div
                  key={source.id}
                  variants={cardVariants}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="group"
                >
                  <Card
                    className="relative overflow-hidden h-full transition-all duration-300 cursor-default"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.03)',
                      backdropFilter: 'blur(12px)',
                      borderColor: `rgba(${rgb}, 0.12)`,
                    }}
                  >
                    {/* Top accent line */}
                    <div
                      className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${source.color}, transparent)`,
                      }}
                    />

                    {/* Hover glow effect */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                      style={{
                        background: `radial-gradient(ellipse at center, rgba(${rgb}, 0.08) 0%, transparent 70%)`,
                      }}
                    />

                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-3 mb-1">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110"
                          style={{
                            backgroundColor: `rgba(${rgb}, 0.15)`,
                          }}
                        >
                          <Icon
                            className="w-5 h-5"
                            style={{ color: source.color }}
                          />
                        </div>
                        <CardTitle
                          className="text-sm font-semibold leading-tight group-hover:text-white transition-colors duration-300"
                          style={{ color: source.color }}
                        >
                          {source.name}
                        </CardTitle>
                      </div>
                      <CardDescription className="text-xs text-white/50 group-hover:text-white/70 transition-colors duration-300">
                        {source.description}
                      </CardDescription>
                    </CardHeader>

                    <CardContent>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs font-medium transition-all duration-200 border-0 gap-1.5"
                        style={{
                          backgroundColor: `rgba(${rgb}, 0.08)`,
                          color: source.color,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = source.color
                          e.currentTarget.style.color = '#fff'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = `rgba(${rgb}, 0.08)`
                          e.currentTarget.style.color = source.color
                        }}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {source.action}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>

          {/* Recent Uploads */}
          <motion.div variants={cardVariants}>
            <Card
              className="overflow-hidden"
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(12px)',
                borderColor: 'rgba(255,255,255,0.08)',
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-white/40" />
                  <CardTitle className="text-sm font-semibold text-white/70">
                    Recent Uploads
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentUploads.map((upload, idx) => {
                  const typeColor = getFileTypeColor(upload.type)
                  const typeRgb = hexToRgb(typeColor)

                  return (
                    <motion.div
                      key={upload.name}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1, duration: 0.3 }}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-200 hover:bg-white/5 group"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `rgba(${typeRgb}, 0.1)`,
                        }}
                      >
                        <File
                          className="w-4 h-4"
                          style={{ color: typeColor }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white/80 truncate group-hover:text-white transition-colors duration-200">
                          {upload.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-white/30 font-mono">
                            {upload.size}
                          </span>
                          <span className="text-[10px] text-white/20">•</span>
                          <span className="text-[10px] text-white/30 font-mono">
                            {upload.timeAgo}
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[10px] px-2 py-0.5 font-mono border-0 shrink-0"
                        style={{
                          backgroundColor: `rgba(${typeRgb}, 0.1)`,
                          color: typeColor,
                        }}
                      >
                        {upload.type}
                      </Badge>
                    </motion.div>
                  )
                })}
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
