import React from 'react';
import { Link } from '@inertiajs/react';
import { FileText, ArrowRight, Github, Linkedin } from 'lucide-react';
import { useCms } from '../Context/CmsContext';

const DEFAULT_TEAM = [
  {
    id: 1,
    name: 'Mushfiqur Rahman Aayan',
    role: 'Founder & Principal Systems Architect',
    bio: 'Leads software design, business workflow automation, and delivery across client projects.',
    avatar_url: null,
    social_links: {
      linkedin: 'https://linkedin.com/company/devcenterpoint',
      github: 'https://github.com/DevCenterPoint',
    },
  },
];

export const AboutPrinciples: React.FC = () => {
  const cms = useCms();
  const teamMembers =
    cms.team && cms.team.length > 0
      ? cms.team.filter((m: any) => m.is_active !== false)
      : DEFAULT_TEAM;

  return (
    <section
      id="about"
      className="py-16 sm:py-24 bg-[var(--bg-canvas)] text-[#19232D] dark:text-[#E9E3D8] border-t hairline-border transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#D99B54]">
              Leadership &amp; Company Profile
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#19232D] dark:text-[#E9E3D8]">
              Clear Accountability From Day One
            </h2>
            <p className="text-base text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
              You work directly with the people designing and building your software—never handed off through layers of account managers.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Team Cards */}
          <div
            className={`lg:col-span-7 grid grid-cols-1 ${
              teamMembers.length > 1 ? 'sm:grid-cols-2' : ''
            } gap-5`}
          >
            {teamMembers.map((member: any) => (
              <div
                key={member.id || member.name}
                className="glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3.5">
                    {member.avatar_url ? (
                      <img
                        src={member.avatar_url}
                        alt={member.name}
                        className="w-12 h-12 rounded-full object-cover border hairline-border shrink-0"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-[#000F26] dark:bg-[#19232D] text-[#E9E3D8] border hairline-border flex items-center justify-center font-bold text-sm shrink-0">
                        {String(member.name || 'D')
                          .split(' ')
                          .map((p: string) => p[0])
                          .slice(0, 2)
                          .join('')
                          .toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#19232D] dark:text-[#E9E3D8] truncate">
                        {member.name}
                      </h3>
                      <p className="text-xs font-medium text-[#2E4AF9] dark:text-[#59BFD1]">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  {member.bio && (
                    <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
                      {member.bio}
                    </p>
                  )}
                </div>

                {member.social_links && (
                  <div className="flex items-center gap-3 pt-2 border-t hairline-border">
                    {member.social_links.linkedin && (
                      <a
                        href={member.social_links.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-[#8392A5] hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors"
                      >
                        <Linkedin className="w-3.5 h-3.5" />
                        <span>LinkedIn</span>
                      </a>
                    )}
                    {member.social_links.github && (
                      <a
                        href={member.social_links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-[#8392A5] hover:text-[#2E4AF9] dark:hover:text-[#59BFD1] transition-colors"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>GitHub</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Corporate / ATS Company Profile Card */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 relative overflow-hidden">
            <div className="amber-rule absolute top-0 inset-x-0" aria-hidden="true" />
            <div className="space-y-4">
              <div className="w-11 h-11 rounded-xl bg-[#D99B54]/15 text-[#D99B54] flex items-center justify-center border border-[#D99B54]/30">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#19232D] dark:text-[#E9E3D8]">
                Evaluating us for a corporate team?
              </h3>
              <p className="text-sm text-[#475569] dark:text-[#B8C2CC] leading-relaxed">
                Open our structured, ATS-friendly Company Profile and Capability Statement—ready to share internally with stakeholders, HR, or procurement, or save directly as a clean PDF.
              </p>
              <ul className="text-sm text-[#475569] dark:text-[#B8C2CC] space-y-1.5 list-disc list-inside">
                <li>Core services &amp; delivery standards</li>
                <li>Leadership &amp; contact details</li>
                <li>Summary of delivered projects</li>
              </ul>
            </div>

            <Link
              href="/company-profile"
              className="editorial-btn-primary w-full px-5 py-3 rounded-full text-sm inline-flex items-center justify-center gap-2"
            >
              <span>View &amp; Download Company Profile</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
