import { StarField } from '@/components/universe/star-field'
import { Navbar } from '@/components/universe/navbar'
import { HeroSection } from '@/components/universe/hero-section'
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
import { Footer } from '@/components/universe/footer'

export default function Home() {
  return (
    <StarField>
      <Navbar />
      <main className="min-h-screen flex flex-col">
        <HeroSection />
        <DomainsSection />
        <FidelityModes />
        <AIAgents />
        <ResearchAssistant />
        <EquationStudio />
        <ResearchWorkspace />
        <VisualizationEngine />
        <CloudSection />
        <ValidationSection />
        <ReportGenerator />
        <div className="mt-auto">
          <Footer />
        </div>
      </main>
    </StarField>
  )
}
