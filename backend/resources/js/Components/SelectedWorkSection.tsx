import React, { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, ExternalLink, Eye } from 'lucide-react';
import { PROJECTS_DATA } from '../data/projects';
import { Project } from '../types';
import { CaseStudyModal } from './CaseStudyModal';
import { useCms } from '../Context/CmsContext';
import { SectionState } from './SectionState';

export function getTaxonomyTier(project: Project): { label: string; badgeClass: string } {
  const id = project.id.toLowerCase();
  if (id.includes('feroza') || id.includes('roadsafety') || id.includes('dcp-studio')) {
    return {
      label: 'Live System',
      badgeClass:
        'bg-[#59BFD1]/12 text-[#0D6E80] dark:text-[#59BFD1] border-[#59BFD1]/30',
    };
  }
  return {
    label: 'Case Study',
    badgeClass:
      'bg-[#2E4AF9]/10 text-[#2E4AF9] dark:text-[#8CA0FF] border-[#2E4AF9]/25',
  };
}

export const SelectedWorkSection: React.FC = () => {
  const cms = useCms();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const hasCmsProjects = Array.isArray(cms.projects);

  const projects: Project[] = useMemo(
    () =>
      hasCmsProjects && cms.projects!.length > 0
        ? cms.projects!.map((p: any, idx: number) => ({
            id: p.slug || String(p.id),
            number: String(idx + 1).padStart(2, '0'),
            title: p.title,
            subtitle: p.subtitle || '',
            category: p.category || 'Business Systems',
            industry: p.industry || 'Operations',
            year: p.year || '2026',
            shortDescription: p.summary || p.shortDescription || '',
            context: p.overview || p.context || '',
            problem: p.problem || '',
            strategy: p.solution || p.strategy || '',
            designHighlights: Array.isArray(p.design_highlights)
              ? p.design_highlights
              : p.designHighlights || [],
            engineeringHighlights: Array.isArray(p.engineering_highlights)
              ? p.engineering_highlights
              : p.engineeringHighlights || [],
            deliveredFunctionality: Array.isArray(p.deliverables)
              ? p.deliverables
              : p.deliveredFunctionality || [],
            techStack: Array.isArray(p.stack) ? p.stack : p.techStack || [],
            architectureOverview: p.architecture || p.architectureOverview || '',
            badgeText: p.badge_text || p.badgeText || 'Delivered System',
            accentColor: p.accent_color || p.accentColor || '#2E4AF9',
            liveUrl: p.live_url || p.liveUrl,
            adminUrl: p.admin_url || p.adminUrl,
            thumbnailUrl: p.thumbnail_url || p.thumbnailUrl,
            demoCredentials:
              p.credentials_username || p.demoCredentials
                ? {
                    username: p.credentials_username || p.demoCredentials?.username,
                    password: p.credentials_password || p.demoCredentials?.password,
                    role: Array.isArray(p.credentials_roles)
                      ? p.credentials_roles[0]
                      : p.demoCredentials?.role || 'Admin',
                    notes: p.demoCredentials?.notes,
                  }
                : undefined,
            githubUrl: p.github_url || p.githubUrl,
            isRealWorldApp:
              p.is_real_world !== undefined ? Boolean(p.is_real_world) : p.isRealWorldApp ?? true,
          }))
        : hasCmsProjects
          ? []
          : PROJECTS_DATA,
    [cms.projects, hasCmsProjects]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const list =
      selectedCategory === 'All'
        ? projects
        : projects.filter((p) => p.category === selectedCategory);
    return list.slice(0, 6);
  }, [projects, selectedCategory]);

  return (
    <section
      id="work"
      className="py-20 sm:py-28 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border relative transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between pb-8 border-b hairline-border gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#D99B54]">
              Selected Work
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8]">
              Real Systems in Daily Use
            </h2>
            <p className="text-base text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
              Practical web platforms, operational portals, and customer systems built for businesses and organizations.
            </p>
          </div>

          <Link
            href="/work"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2E4AF9] dark:text-[#59BFD1] hover:underline shrink-0"
          >
            <span>View all case studies</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Clean Category Filter */}
        {categories.length > 2 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#2E4AF9] text-white border-[#2E4AF9]'
                      : 'bg-[var(--bg-subtle)] text-[#475569] dark:text-[#B8C2CC] border-[var(--border-hairline)] hover:text-[#19232D] dark:hover:text-[#E9E3D8]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Case Study Grid */}
        {filteredProjects.length === 0 ? (
          <SectionState
            variant="empty"
            title="Case studies are being updated"
            description="New project summaries are being prepared. Please check back shortly."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => {
              const tier = getTaxonomyTier(project);
              const thumb = (project as any).thumbnailUrl as string | undefined;

              return (
                <article
                  key={project.id}
                  className="group glass-panel rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#2E4AF9]/45 dark:hover:border-[#59BFD1]/45 transition-all"
                >
                  <div>
                    {thumb ? (
                      <div className="aspect-video overflow-hidden bg-[var(--bg-subtle)] border-b hairline-border">
                        <img
                          src={thumb}
                          alt={`${project.title} preview`}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    ) : (
                      <div className="amber-rule w-full" aria-hidden="true" />
                    )}

                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#64748B] dark:text-[#8392A5]">
                          {project.industry || project.category}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${tier.badgeClass}`}
                        >
                          {tier.label}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold text-[#19232D] dark:text-[#E9E3D8] group-hover:text-[#2E4AF9] dark:group-hover:text-[#59BFD1] transition-colors">
                        {project.title}
                      </h3>

                      {project.subtitle && (
                        <p className="text-sm font-medium text-[#2E4AF9] dark:text-[#59BFD1]">
                          {project.subtitle}
                        </p>
                      )}

                      <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed line-clamp-3">
                        {project.shortDescription || project.problem}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t hairline-border bg-[var(--bg-subtle)]/40 flex items-center justify-between gap-3 text-xs font-semibold">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/work/${project.id}`}
                        className="inline-flex items-center gap-1.5 text-[#19232D] dark:text-[#E9E3D8] hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors"
                      >
                        <span>Read Case Study</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="inline-flex items-center gap-1 text-[#64748B] dark:text-[#8392A5] hover:text-[#19232D] dark:hover:text-[#E9E3D8] transition-colors cursor-pointer"
                        title="Quick overview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Quick View</span>
                      </button>
                    </div>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#59BFD1] hover:underline"
                        aria-label={`Open live site for ${project.title}`}
                      >
                        <span>Live</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {activeProject && (
        <CaseStudyModal project={activeProject} onClose={() => setActiveProject(null)} />
      )}
    </section>
  );
};
