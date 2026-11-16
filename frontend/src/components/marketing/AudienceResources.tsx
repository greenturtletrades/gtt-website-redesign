import type { CSSProperties } from "react";
import { ArrowRight, FileCheck2, GitCompareArrows, Landmark, ScanSearch, Send, Workflow } from "lucide-react";
import { NavigationLink } from "../../seo/NavigationLink";
import { getViewFromPath, type ViewType } from "../../seo/routes";
import { SectionHeading } from "./PageBlocks";
import { useCardReveal } from "./useCardReveal";

type ResourceSection = {
  kicker: string;
  title: string;
  body: string;
  links: Array<{ label: string; href: string; description: string }>;
};

const resourceIcons = {
  "/copy-trading-platform": Workflow,
  "/trader-verification-guide": FileCheck2,
  "/traders/apply": Send,
  "/trader-marketplace": ScanSearch,
  "/investor-capital-for-traders": Landmark,
  "/prop-firm-alternative": GitCompareArrows,
};

export function AudienceResources({ section, id, onNavigate, animated = false }: {
  section: ResourceSection;
  id: string;
  onNavigate?: (view: ViewType) => void;
  animated?: boolean;
}) {
  const root = useCardReveal(animated);

  return <section ref={root} className={`gtt-section${animated ? " gtt-resource-motion gtt-card-motion" : ""}`} aria-labelledby={id}>
    <div className="home-section-inner">
      <SectionHeading id={id} kicker={section.kicker} title={section.title} intro={section.body} />
      <div className="gtt-card-grid">
        {section.links.map((link, index) => {
          const view = getViewFromPath(link.href);
          const Icon = resourceIcons[link.href as keyof typeof resourceIcons] || FileCheck2;
          return <NavigationLink key={link.href} view={view} onClick={() => onNavigate?.(view)} className={`gtt-card gtt-guide-card${animated ? " gtt-motion-card" : ""}`} style={animated ? { "--gtt-card-delay": `${(index % 3) * 90}ms` } as CSSProperties : undefined}>
            {animated && <span className="gtt-resource-icon gtt-motion-icon" aria-hidden="true"><Icon size={24} strokeWidth={1.7} /></span>}
            <h3>{link.label}</h3>
            <p>{link.description}</p>
            <span className="gtt-card-link">Read more <ArrowRight size={16} aria-hidden="true" /></span>
          </NavigationLink>;
        })}
      </div>
    </div>
  </section>;
}
