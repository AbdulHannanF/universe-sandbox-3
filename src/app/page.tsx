import { StarField } from '@/components/universe/star-field'
import { Navbar } from '@/components/universe/navbar'
import { HeroSection } from '@/components/universe/hero-section'
import { PhilosophySection } from '@/components/universe/philosophy-section'
import { SimulationQuickStart } from '@/components/universe/simulation-quickstart'
import { SavedSimulations } from '@/components/universe/saved-simulations'
import { DomainsSection } from '@/components/universe/domains-section'
import { FidelityModes } from '@/components/universe/fidelity-modes'
import { AIAgents } from '@/components/universe/ai-agents'
import { ResearchAssistant } from '@/components/universe/research-assistant'
import { EquationStudio } from '@/components/universe/equation-studio'
import { ResearchWorkspace } from '@/components/universe/research-workspace'
import { VisualizationEngine } from '@/components/universe/visualization-engine'
import { CloudSection } from '@/components/universe/cloud-section'
import { ValidationSection } from '@/components/universe/validation-section'
import { ReportGenerator } from '@/components/universe/report-generator'
import { NBodySimulation } from '@/components/universe/nbody-simulation'
import { HeatSimulation } from '@/components/universe/heat-simulation'
import { WaveSimulation } from '@/components/universe/wave-simulation'
import { FluidSimulation } from '@/components/universe/fluid-simulation'
import { LorenzAttractor } from '@/components/universe/lorenz-attractor'
import { MandelbrotExplorer } from '@/components/universe/mandelbrot-explorer'
import { DoublePendulum } from '@/components/universe/double-pendulum'
import { GameOfLife } from '@/components/universe/game-of-life'
import { CommunityDashboard } from '@/components/universe/community-dashboard'
import { PeriodicTable } from '@/components/universe/periodic-table'
import { LongTermVision } from '@/components/universe/long-term-vision'
import { MilestonesTimeline } from '@/components/universe/milestones-timeline'
import { SectionDivider } from '@/components/universe/section-divider'
import { Footer } from '@/components/universe/footer'
import { CosmicSettingsProvider, CosmicSettingsPanel } from '@/components/universe/cosmic-settings'
import { AmbientSoundscape } from '@/components/universe/ambient-soundscape'
import { ScrollProgress } from '@/components/universe/scroll-progress'
import { KeyboardShortcuts } from '@/components/universe/keyboard-shortcuts'

export default function Home() {
  return (
    <CosmicSettingsProvider>
      <StarField>
        <Navbar />
        <ScrollProgress />
        <main className="min-h-screen flex flex-col">
          <HeroSection />
          <SectionDivider color1="#00d4ff" color2="#8b5cf6" />
          <PhilosophySection />
          <SectionDivider color1="#8b5cf6" color2="#ec4899" />
          <SimulationQuickStart />
          <SectionDivider color1="#ec4899" color2="#00d4ff" />
          <SavedSimulations />
          <SectionDivider color1="#00d4ff" color2="#ff6b35" />
          <DomainsSection />
          <SectionDivider color1="#ff6b35" color2="#10b981" />
          <FidelityModes />
          <SectionDivider color1="#10b981" color2="#00d4ff" />
          <AIAgents />
          <SectionDivider color1="#00d4ff" color2="#8b5cf6" />
          <ResearchAssistant />
          <SectionDivider color1="#8b5cf6" color2="#f59e0b" />
          <EquationStudio />
          <SectionDivider color1="#f59e0b" color2="#10b981" />
          <ResearchWorkspace />
          <SectionDivider color1="#10b981" color2="#00d4ff" />
          <VisualizationEngine />
          <SectionDivider color1="#00d4ff" color2="#8b5cf6" />
          <CloudSection />
          <SectionDivider color1="#8b5cf6" color2="#ff6b35" />
          <ValidationSection />
          <SectionDivider color1="#ff6b35" color2="#ec4899" />
          <ReportGenerator />
          <SectionDivider color1="#ec4899" color2="#10b981" />
          <NBodySimulation />
          <SectionDivider color1="#10b981" color2="#ff6b35" />
          <HeatSimulation />
          <SectionDivider color1="#ff6b35" color2="#00d4ff" />
          <WaveSimulation />
          <SectionDivider color1="#00d4ff" color2="#8b5cf6" />
          <PeriodicTable />
          <SectionDivider color1="#8b5cf6" color2="#00d4aa" />
          <FluidSimulation />
          <SectionDivider color1="#8b5cf6" color2="#00d4ff" />
          <LorenzAttractor />
          <SectionDivider color1="#8b5cf6" color2="#ec4899" />
          <MandelbrotExplorer />
          <SectionDivider color1="#ec4899" color2="#ff6b35" />
          <DoublePendulum />
          <SectionDivider color1="#ff6b35" color2="#10b981" />
          <GameOfLife />
          <SectionDivider color1="#10b981" color2="#ec4899" />
          <CommunityDashboard />
          <SectionDivider color1="#ff6b35" color2="#8b5cf6" />
          <LongTermVision />
          <SectionDivider color1="#00d4ff" color2="#ec4899" />
          <MilestonesTimeline />
          <div className="mt-auto">
            <Footer />
          </div>
        </main>
        <CosmicSettingsPanel />
        <AmbientSoundscape />
        <KeyboardShortcuts />
      </StarField>
    </CosmicSettingsProvider>
  )
}
