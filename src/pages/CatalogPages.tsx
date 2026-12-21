import { InDevelopmentPreview, InDevelopmentSections, InternalToolsSection, PlatformToolsSection } from '@/components/Catalog';
import { DataModelsSection } from '@/components/DataModels';
import { AdoptionStrip, HighlightsPanel } from '@/components/HomePanels';
import { ReportSpaceGrid } from '@/components/ReportSpaces';
import { ViewerMap } from '@/components/ViewerMap';
import { DemoNotice, Hero } from '@/components/ui';
import { APP_NAME } from '@/data/content';
import { ORG_NAME } from '@/data/org';

export function HomePage() {
  return (
    <>
      <Hero
        eyebrow={ORG_NAME}
        title={APP_NAME}
        bold
        subtitle="Explore Report Spaces, the Data Models behind them, analytical tools and what's under construction, all in one place."
      />
      <DemoNotice />
      <HighlightsPanel />
      <InternalToolsSection more />
      <ReportSpaceGrid variant="preview" />
      <DataModelsSection variant="preview" />
      <InDevelopmentPreview />
      <AdoptionStrip />
      <ViewerMap />
    </>
  );
}

export function ReportSpacesPage() {
  return (
    <>
      <Hero title="Report Spaces" subtitle="Search by name, report or page, or filter by business segment and function. Open a Report Space to see its reports, audiences and the models they use." />
      <ReportSpaceGrid />
    </>
  );
}

export function DataModelsPage() {
  return (
    <>
      <Hero title="Data Models" subtitle="Certified semantic models you can build reports on. See where you have access, request it where you don't, and explore each model's diagram and dictionary." />
      <DataModelsSection />
    </>
  );
}

export function ToolsPage() {
  return (
    <>
      <Hero title="Analytical Tools" subtitle="Our own tools, plus the Fabric and Power BI features that help you get answers from your data." />
      <InternalToolsSection />
      <PlatformToolsSection />
    </>
  );
}

export function InDevelopmentPage() {
  return (
    <>
      <Hero title="Under Construction" subtitle="A selection of the reports, tools and data models we have in pilot or being built. Ask for a demo of anything that fits your work." />
      <InDevelopmentSections />
    </>
  );
}
