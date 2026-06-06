'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileUp,
  FileText,
  Database,
  Globe,
  Telescope,
  Upload,
  Clock,
  File,
  CloudDownload,
  BarChart3,
  Sun,
  Atom,
  HardDrive,
  Sparkles,
  CheckCircle2,
  Loader2,
  AlertCircle,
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
  progress: number
  size: string
}

interface RecentUpload {
  name: string
  size: string
  timeAgo: string
  type: string
  status: 'complete' | 'processing' | 'error'
}

interface QuickImport {
  id: string
  name: string
  description: string
  icon: React.ElementType
  color: string
  records: string
}

const dataSources: DataSource[] = [
  {
    id: 'papers',
    name: 'Research Papers',
    icon: FileText,
    color: '#00d4ff',
    description: 'Upload and analyze scientific papers',
    action: 'Upload',
    progress: 78,
    size: '2.4 GB',
  },
  {
    id: 'datasets',
    name: 'Datasets',
    icon: Database,
    color: '#8b5cf6',
    description: 'Import CSV and structured data',
    action: 'Import',
    progress: 45,
    size: '4.8 GB',
  },
  {
    id: 'dbs',
    name: 'Scientific DBs',
    icon: Globe,
    color: '#10b981',
    description: 'Connect to external databases',
    action: 'Connect',
    progress: 100,
    size: '1.2 GB',
  },
  {
    id: 'observations',
    name: 'Observations',
    icon: Telescope,
    color: '#f59e0b',
    description: 'Input experimental results',
    action: 'Input',
    progress: 23,
    size: '890 MB',
  },
]

const recentUploads: RecentUpload[] = [
  {
    name: 'stellar_evolution_2024.pdf',
    size: '2.4 MB',
    timeAgo: '2h ago',
    type: 'PDF',
    status: 'complete',
  },
  {
    name: 'dark_matter_simulations.csv',
    size: '156 KB',
    timeAgo: '5h ago',
    type: 'CSV',
    status: 'complete',
  },
  {
    name: 'fusion_reactor_data.json',
    size: '890 KB',
    timeAgo: '1d ago',
    type: 'JSON',
    status: 'complete',
  },
  {
    name: 'nebula_spectra.nc',
    size: '3.2 MB',
    timeAgo: '1d ago',
    type: 'NetCDF',
    status: 'processing',
  },
  {
    name: 'cosmic_rays_2024.h5',
    size: '12.8 MB',
    timeAgo: '2d ago',
    type: 'HDF5',
    status: 'error',
  },
]

const quickImports: QuickImport[] = [
  {
    id: 'climate',
    name: 'Sample Climate Data',
    description: 'Global temperature & CO₂ records, 1850–2024',
    icon: Sun,
    color: '#f59e0b',
    records: '42K records',
  },
  {
    id: 'stellar',
    name: 'Stellar Catalog',
    description: 'Hipparcos star catalog with parallax data',
    icon: Telescope,
    color: '#8b5cf6',
    records: '118K stars',
  },
  {
    id: 'particles',
    name: 'Particle Dataset',
    description: 'CERN open data collision events',
    icon: Atom,
    color: '#00d4ff',
    records: '1.2M events',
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
    case 'NetCDF':
      return '#00d4ff'
    case 'HDF5':
      return '#8b5cf6'
    default:
      return '#6b7280'
  }
}

function getStatusIcon(status: RecentUpload['status']) {
  switch (status) {
    case 'complete':
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
    case 'processing':
      return <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
    case 'error':
      return <AlertCircle className="w-3.5 h-3.5 text-red-400" />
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
  }

  const storageUsed = 12.4
  const storageTotal = 50
  const storagePercent = (storageUsed / storageTotal) * 100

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
              className="overflow-hidden transition-all duration-500 relative"
              style={{
                backgroundColor: isDragOver ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.02)',
                backdropFilter: 'blur(12px)',
                borderColor: isDragOver ? 'rgba(0,212,255,0.5)' : 'rgba(255,255,255,0.06)',
                borderStyle: 'dashed',
                borderWidth: '2px',
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {/* Animated glow effect on drag */}
              <AnimatePresence>
                {isDragOver && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 pointer-events-none rounded-xl"
                    style={{
                      boxShadow: 'inset 0 0 60px rgba(0,212,255,0.15), 0 0 30px rgba(0,212,255,0.1)',
                    }}
                  />
                )}
              </AnimatePresence>

              {/* Pulsing border animation */}
              <motion.div
                className="absolute inset-0 rounded-xl pointer-events-none"
                animate={isDragOver ? { opacity: 1 } : { opacity: [0.3, 0.7, 0.3] }}
                transition={isDragOver ? { duration: 0.2 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  border: '2px dashed transparent',
                  borderColor: isDragOver ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.04)',
                  margin: '-2px',
                }}
              />

              <CardContent className="p-8 sm:p-12 flex flex-col items-center justify-center text-center relative z-10">
                <motion.div
                  animate={isDragOver ? { scale: 1.15, y: -8 } : { scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="mb-5"
                >
                  <div
                    className="w-20 h-20 rounded-2xl flex items-center justify-center transition-all duration-500 relative"
                    style={{
                      backgroundColor: isDragOver ? 'rgba(0,212,255,0.2)' : 'rgba(255,255,255,0.04)',
                      background: isDragOver
                        ? 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(139,92,246,0.2))'
                        : 'rgba(255,255,255,0.04)',
                    }}
                  >
                    <FileUp
                      className={`w-9 h-9 transition-colors duration-300 ${isDragOver ? 'text-cyan-400' : 'text-white/25'}`}
                    />
                    {/* Floating particles around icon when dragging */}
                    {isDragOver && (
                      <>
                        {[0, 1, 2, 3].map((i) => (
                          <motion.div
                            key={i}
                            className="absolute w-1.5 h-1.5 rounded-full bg-cyan-400/60"
                            animate={{
                              x: [0, Math.cos((i * Math.PI) / 2) * 30],
                              y: [0, Math.sin((i * Math.PI) / 2) * 30],
                              opacity: [0.8, 0],
                              scale: [1, 0.5],
                            }}
                            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                          />
                        ))}
                      </>
                    )}
                  </div>
                </motion.div>
                <p className={`text-lg font-semibold mb-1 transition-colors duration-300 ${isDragOver ? 'text-cyan-400' : 'text-white/70'}`}>
                  {isDragOver ? 'Drop files to upload' : 'Drop files here or click to upload'}
                </p>
                <p className="text-sm text-white/30 mb-4">
                  Supports files up to 500 MB
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {[
                    { label: 'PDF', color: '#ef4444' },
                    { label: 'CSV', color: '#10b981' },
                    { label: 'JSON', color: '#f59e0b' },
                    { label: 'NetCDF', color: '#00d4ff' },
                    { label: 'HDF5', color: '#8b5cf6' },
                  ].map((fmt) => {
                    const rgb = hexToRgb(fmt.color)
                    return (
                      <Badge
                        key={fmt.label}
                        variant="outline"
                        className="text-[10px] px-2.5 py-0.5 font-mono font-medium border-0"
                        style={{
                          backgroundColor: `rgba(${rgb}, 0.08)`,
                          color: `${fmt.color}99`,
                        }}
                      >
                        {fmt.label}
                      </Badge>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Data Source Cards + Quick Import Side Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4">
            {/* Data Source Cards */}
            <motion.div
              variants={containerVariants}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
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
                          <div className="flex-1 min-w-0">
                            <CardTitle
                              className="text-sm font-semibold leading-tight group-hover:text-white transition-colors duration-300"
                              style={{ color: source.color }}
                            >
                              {source.name}
                            </CardTitle>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[10px] text-white/30 font-mono">{source.size}</span>
                            </div>
                          </div>
                        </div>
                        <CardDescription className="text-xs text-white/50 group-hover:text-white/70 transition-colors duration-300">
                          {source.description}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="space-y-3">
                        {/* Progress bar */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[9px] text-white/30 font-mono uppercase tracking-wider">Capacity</span>
                            <span className="text-[9px] font-mono" style={{ color: source.color }}>
                              {source.progress}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: `rgba(${rgb}, 0.08)` }}>
                            <motion.div
                              className="h-full rounded-full"
                              style={{
                                background: `linear-gradient(90deg, ${source.color}, ${source.color}aa)`,
                              }}
                              initial={{ width: 0 }}
                              whileInView={{ width: `${source.progress}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                            />
                          </div>
                        </div>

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

            {/* Quick Import + Storage Panel */}
            <div className="space-y-4">
              {/* Quick Import */}
              <motion.div variants={cardVariants}>
                <Card
                  className="overflow-hidden h-fit"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: 'rgba(139,92,246,0.12)',
                  }}
                >
                  <CardHeader className="pb-2 pt-3 px-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-purple-400/60" />
                      <CardTitle className="text-xs font-semibold text-white/60 uppercase tracking-wider">
                        Quick Import
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="px-3 pb-3 space-y-1.5">
                    {quickImports.map((item) => {
                      const Icon = item.icon
                      const rgb = hexToRgb(item.color)
                      return (
                        <button
                          key={item.id}
                          className="w-full flex items-start gap-3 p-2.5 rounded-lg transition-all duration-200 cursor-pointer text-left group/qi"
                          style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = `rgba(${rgb}, 0.06)`
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'
                          }}
                        >
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-200 group-hover/qi:scale-110"
                            style={{ backgroundColor: `rgba(${rgb}, 0.12)` }}
                          >
                            <Icon className="w-4 h-4" style={{ color: item.color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-white/70 group-hover/qi:text-white transition-colors">
                              {item.name}
                            </p>
                            <p className="text-[10px] text-white/30 mt-0.5 leading-tight">{item.description}</p>
                            <Badge
                              variant="outline"
                              className="text-[8px] px-1.5 py-0 border-0 mt-1 font-mono"
                              style={{
                                backgroundColor: `rgba(${rgb}, 0.08)`,
                                color: `${item.color}99`,
                              }}
                            >
                              {item.records}
                            </Badge>
                          </div>
                          <CloudDownload className="w-3.5 h-3.5 text-white/0 group-hover/qi:text-white/40 transition-colors shrink-0 mt-1" />
                        </button>
                      )
                    })}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Storage Usage */}
              <motion.div variants={cardVariants}>
                <Card
                  className="overflow-hidden"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(12px)',
                    borderColor: 'rgba(255,255,255,0.06)',
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <HardDrive className="w-3.5 h-3.5 text-white/30" />
                      <span className="text-xs font-medium text-white/40 uppercase tracking-wider">Storage</span>
                    </div>
                    <div className="flex items-baseline gap-1 mb-2">
                      <span className="text-lg font-bold text-white/90 font-mono">{storageUsed}</span>
                      <span className="text-xs text-white/30 font-mono">GB / {storageTotal} GB</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden mb-2" style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}>
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          background: 'linear-gradient(90deg, #10b981, #00d4ff, #8b5cf6)',
                        }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${storagePercent}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, delay: 0.5, ease: 'easeOut' }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] text-white/25 font-mono">{storagePercent.toFixed(1)}% used</span>
                      <span className="text-[9px] text-emerald-400/60 font-mono">{(storageTotal - storageUsed).toFixed(1)} GB free</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>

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
                  <Badge
                    className="text-[9px] px-1.5 py-0 border-0 ml-auto font-mono"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      color: 'rgba(255,255,255,0.3)',
                    }}
                  >
                    {recentUploads.length} files
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-1">
                {recentUploads.map((upload, idx) => {
                  const typeColor = getFileTypeColor(upload.type)
                  const typeRgb = hexToRgb(typeColor)

                  return (
                    <motion.div
                      key={upload.name}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.08, duration: 0.3 }}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors duration-200 hover:bg-white/5 group"
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `rgba(${typeRgb}, 0.08)`,
                        }}
                      >
                        {upload.type === 'PDF' ? (
                          <FileText className="w-4 h-4" style={{ color: typeColor }} />
                        ) : upload.type === 'CSV' ? (
                          <BarChart3 className="w-4 h-4" style={{ color: typeColor }} />
                        ) : upload.type === 'JSON' ? (
                          <Database className="w-4 h-4" style={{ color: typeColor }} />
                        ) : (
                          <File className="w-4 h-4" style={{ color: typeColor }} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white/80 truncate group-hover:text-white transition-colors duration-200">
                          {upload.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-white/30 font-mono">
                            {upload.size}
                          </span>
                          <span className="text-[10px] text-white/15">•</span>
                          <span className="text-[10px] text-white/30 font-mono">
                            {upload.timeAgo}
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[10px] px-2 py-0.5 font-mono border-0 shrink-0"
                        style={{
                          backgroundColor: `rgba(${typeRgb}, 0.08)`,
                          color: `${typeColor}cc`,
                        }}
                      >
                        {upload.type}
                      </Badge>
                      <div className="shrink-0">
                        {getStatusIcon(upload.status)}
                      </div>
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
