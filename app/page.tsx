import { ProjectShowcase } from "@/components/ProjectShowcase";
import { ScrollReveal } from "@/components/ScrollReveal";
import { projects } from "@/data/projects";

export default function HomePage() {
  return (
    <>
      {/* Hero: the proof claim up front, no reintroduction. */}
      <section className="pt-24 md:pt-28">
        <div className="mx-auto max-w-[1600px] px-6 md:px-12">
          <ScrollReveal>
            <h1 className="max-w-4xl text-4xl font-medium leading-[1.05] tracking-tight text-ink md:text-6xl lg:text-7xl">
              Product, brand, and engineering.{" "}
              <span className="font-light text-ink-muted">End to end.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base text-ink-soft md:mt-8 md:text-lg">
              Six live sites below, each shipped solo. Click into any one.
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Six colored tiles, each with a mobile-viewport mockup of the live
          site. Responsive: 1 col → 2 cols → 3 cols. */}
      <section className="pb-4 pt-8 md:pb-6 md:pt-10">
        <div className="mx-auto max-w-[1600px] px-6 md:px-12">
          <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 md:gap-y-12 lg:grid-cols-3">
            {projects.map((project, i) => (
              <div key={project.slug} className="min-w-0">
                <ProjectShowcase project={project} eager={i < 3} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
