"use client";

import type {
  Resume,
  Experience,
  Education,
  Project,
  SkillCategory,
  AdditionalSection,
} from "@/lib/types";
import { XIcon } from "@/components/ui/icons";

// Workspace density: this is a form people fill in repeatedly, so fields are
// compact and labels are quiet sentence-case rather than letterspaced caps.
const inputCls =
  "w-full rounded-md border border-line-2 bg-surface-2 px-2.5 py-1.5 text-[13px] text-ink placeholder:text-ink-3 transition-colors focus:border-signal focus:outline-none";
const labelCls = "mb-1 block text-[11px] text-ink-2";

function Field({ label, value, onChange, placeholder, textarea }: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  textarea?: boolean;
}) {
  return (
    <div>
      {label ? <label className={labelCls}>{label}</label> : null}
      {textarea ? (
        <textarea
          className={`${inputCls} min-h-20 resize-y`}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className={inputCls}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

function Card({ title, onRemove, children, removable }: {
  title: string;
  onRemove?: () => void;
  children: React.ReactNode;
  removable?: boolean;
}) {
  return (
    <div className="border-line bg-surface-2/40 rounded-md border p-3">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <p className="text-ink truncate text-[13px] font-medium">{title}</p>
        {removable && onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            className="text-ink-3 hover:text-bad shrink-0 cursor-pointer text-xs font-medium transition-colors"
          >
            Remove
          </button>
        ) : null}
      </div>
      {children}
    </div>
  );
}

export default function ResumeEditor({
  resume,
  onChange,
}: {
  resume: Resume;
  onChange: (r: Resume) => void;
}) {
  const setContact = (field: keyof Resume["contact"], value: string) =>
    onChange({ ...resume, contact: { ...resume.contact, [field]: value } });

  const setExp = (i: number, patch: Partial<Experience>) =>
    onChange({
      ...resume,
      experience: resume.experience.map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
    });

  const setEdu = (i: number, patch: Partial<Education>) =>
    onChange({
      ...resume,
      education: resume.education.map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
    });

  const setProj = (i: number, patch: Partial<Project>) =>
    onChange({
      ...resume,
      projects: resume.projects.map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
    });

  const setSkill = (i: number, patch: Partial<SkillCategory>) =>
    onChange({
      ...resume,
      skills: resume.skills.map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
    });

  // Guard against workspaces persisted before additionalSections existed.
  const additionalSections = resume.additionalSections ?? [];
  const setAdditional = (i: number, patch: Partial<AdditionalSection>) =>
    onChange({
      ...resume,
      additionalSections: additionalSections.map((s, idx) =>
        idx === i ? { ...s, ...patch } : s,
      ),
    });

  return (
    <div className="space-y-3">
      {/* Contact */}
      <section className="border-line bg-surface rounded-lg border p-4">
        <h3 className="text-ink border-line/80 mb-3 border-b pb-2 text-sm font-medium">Contact</h3>
        <div className="grid gap-x-3 gap-y-2.5 sm:grid-cols-2">
          <Field label="Full name" value={resume.contact.name} onChange={(v) => setContact("name", v)} />
          <Field label="Headline / title" value={resume.contact.title} onChange={(v) => setContact("title", v)} />
          <Field label="Email" value={resume.contact.email} onChange={(v) => setContact("email", v)} />
          <Field label="Phone" value={resume.contact.phone} onChange={(v) => setContact("phone", v)} />
          <Field label="Location" value={resume.contact.location} onChange={(v) => setContact("location", v)} />
          <Field label="Website" value={resume.contact.website || ""} onChange={(v) => setContact("website", v)} />
          <Field label="LinkedIn" value={resume.contact.linkedin || ""} onChange={(v) => setContact("linkedin", v)} />
        </div>
      </section>

      {/* Summary */}
      <section className="border-line bg-surface rounded-lg border p-4">
        <h3 className="text-ink border-line/80 mb-3 border-b pb-2 text-sm font-medium">Summary</h3>
        <Field textarea value={resume.summary} placeholder="2–3 sentence professional summary" onChange={(v) => onChange({ ...resume, summary: v })} />
      </section>

      {/* Experience */}
      <section className="border-line bg-surface rounded-lg border p-4">
        <SectionHeader title="Experience" count={resume.experience.length} />
        <div className="space-y-2.5">
          {resume.experience.map((e, i) => (
            <Card
              key={e.id}
              title={e.role || "Experience"}
              removable
              onRemove={() => onChange({ ...resume, experience: resume.experience.filter((_, idx) => idx !== i) })}
            >
              <div className="grid gap-x-3 gap-y-2.5 sm:grid-cols-2">
                <Field label="Job title" value={e.role} onChange={(v) => setExp(i, { role: v })} />
                <Field label="Company" value={e.company} onChange={(v) => setExp(i, { company: v })} />
                <Field label="Start date" value={e.startDate} onChange={(v) => setExp(i, { startDate: v })} />
                <Field label="End date" value={e.endDate} onChange={(v) => setExp(i, { endDate: v })} />
              </div>
              <div className="mt-2.5">
                <label className={labelCls}>Bullet points</label>
                <BulletEditor bullets={e.bullets} onChange={(bullets) => setExp(i, { bullets })} />
              </div>
            </Card>
          ))}
        </div>
        <AddButton label="Add experience" onClick={() => addExperience(resume, onChange)} />
      </section>

      {/* Projects */}
      <section className="border-line bg-surface rounded-lg border p-4">
        <SectionHeader title="Projects" count={resume.projects.length} />
        <div className="space-y-2.5">
          {resume.projects.map((p, i) => (
            <Card
              key={p.id}
              title={p.name || "Project"}
              removable
              onRemove={() => onChange({ ...resume, projects: resume.projects.filter((_, idx) => idx !== i) })}
            >
              <div className="grid gap-x-3 gap-y-2.5 sm:grid-cols-2">
                <Field label="Project name" value={p.name} onChange={(v) => setProj(i, { name: v })} />
                <Field label="Link" value={p.link || ""} onChange={(v) => setProj(i, { link: v })} />
              </div>
              <div className="mt-2.5">
                <Field textarea label="Description" value={p.description || ""} onChange={(v) => setProj(i, { description: v })} />
              </div>
              <div className="mt-2.5">
                <label className={labelCls}>Highlights</label>
                <BulletEditor bullets={p.bullets} onChange={(bullets) => setProj(i, { bullets })} />
              </div>
            </Card>
          ))}
        </div>
        <AddButton label="Add project" onClick={() => addProject(resume, onChange)} />
      </section>

      {/* Education */}
      <section className="border-line bg-surface rounded-lg border p-4">
        <SectionHeader title="Education" count={resume.education.length} />
        <div className="space-y-2.5">
          {resume.education.map((ed, i) => (
            <Card
              key={ed.id}
              title={ed.institution || "Education"}
              removable
              onRemove={() => onChange({ ...resume, education: resume.education.filter((_, idx) => idx !== i) })}
            >
              <div className="grid gap-x-3 gap-y-2.5 sm:grid-cols-2">
                <Field label="Institution" value={ed.institution} onChange={(v) => setEdu(i, { institution: v })} />
                <Field label="Degree / certification" value={ed.degree} onChange={(v) => setEdu(i, { degree: v })} />
                <Field label="Start date" value={ed.startDate || ""} onChange={(v) => setEdu(i, { startDate: v })} />
                <Field label="End date" value={ed.endDate || ""} onChange={(v) => setEdu(i, { endDate: v })} />
              </div>
            </Card>
          ))}
        </div>
        <AddButton label="Add education" onClick={() => addEducation(resume, onChange)} />
      </section>

      {/* Skills */}
      <section className="border-line bg-surface rounded-lg border p-4">
        <SectionHeader title="Skills" count={resume.skills.length} />
        <div className="space-y-2.5">
          {resume.skills.map((s, i) => (
            <Card
              key={s.id}
              title={s.name || "Skill group"}
              removable
              onRemove={() => onChange({ ...resume, skills: resume.skills.filter((_, idx) => idx !== i) })}
            >
              <div className="grid gap-x-3 gap-y-2.5 sm:grid-cols-2">
                <Field label="Category (e.g. Languages)" value={s.name} onChange={(v) => setSkill(i, { name: v })} />
                <Field label="Skills (comma separated)" value={s.items.join(", ")} onChange={(v) => setSkill(i, { items: v.split(",").map((x) => x.trim()).filter(Boolean) })} />
              </div>
            </Card>
          ))}
        </div>
        <AddButton label="Add skill group" onClick={() => addSkill(resume, onChange)} />
      </section>

      {/* Additional sections */}
      <section className="border-line bg-surface rounded-lg border p-4">
        <SectionHeader title="Additional sections" count={additionalSections.length} />
        <p className="text-ink-3 -mt-1 mb-3 text-[11px] leading-relaxed">
          Publications, achievements, leadership, certifications, languages — anything beyond the standard sections.
        </p>
        <div className="space-y-2.5">
          {additionalSections.map((s, i) => (
            <Card
              key={s.id}
              title={s.heading || "Section"}
              removable
              onRemove={() =>
                onChange({
                  ...resume,
                  additionalSections: additionalSections.filter((_, idx) => idx !== i),
                })
              }
            >
              <Field
                label="Section heading"
                value={s.heading}
                placeholder="e.g. Research & Publications"
                onChange={(v) => setAdditional(i, { heading: v })}
              />
              <div className="mt-2.5">
                <label className={labelCls}>Entries</label>
                <BulletEditor bullets={s.bullets} onChange={(bullets) => setAdditional(i, { bullets })} />
              </div>
            </Card>
          ))}
        </div>
        <AddButton label="Add section" onClick={() => addAdditionalSection(resume, onChange)} />
      </section>
    </div>
  );
}

function SectionHeader({ title, count }: { title: string; count: number }) {
  return (
    <div className="border-line/80 mb-3 flex items-baseline justify-between border-b pb-2">
      <h3 className="text-ink text-sm font-medium">{title}</h3>
      <span className="text-ink-3 text-[11px] tabular-nums">{count}</span>
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="border-line-2 text-ink-2 hover:border-signal/50 hover:text-signal mt-3 cursor-pointer rounded-md border border-dashed px-3 py-1.5 text-[13px] transition-colors"
    >
      + {label}
    </button>
  );
}

function BulletEditor({ bullets, onChange }: { bullets: string[]; onChange: (b: string[]) => void }) {
  const set = (i: number, v: string) => {
    const next = [...bullets];
    next[i] = v;
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {bullets.map((b, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="text-ink-3" aria-hidden="true">
            •
          </span>
          <input
            className={inputCls}
            value={b}
            onChange={(e) => set(i, e.target.value)}
            placeholder="Achievement / responsibility"
          />
          <button
            type="button"
            onClick={() => onChange(bullets.filter((_, idx) => idx !== i))}
            className="text-ink-3 hover:text-bad hover:bg-surface-3 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors"
            aria-label="Remove bullet"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...bullets, ""])}
        className="text-signal hover:text-ink cursor-pointer text-[13px] transition-colors"
      >
        + Add bullet
      </button>
    </div>
  );
}

function addExperience(resume: Resume, onChange: (r: Resume) => void) {
  onChange({
    ...resume,
    experience: [...resume.experience, { id: `exp-${Date.now()}`, company: "", role: "", startDate: "", endDate: "", bullets: [] }],
  });
}
function addProject(resume: Resume, onChange: (r: Resume) => void) {
  onChange({ ...resume, projects: [...resume.projects, { id: `proj-${Date.now()}`, name: "", bullets: [] }] });
}
function addEducation(resume: Resume, onChange: (r: Resume) => void) {
  onChange({ ...resume, education: [...resume.education, { id: `edu-${Date.now()}`, institution: "", degree: "" }] });
}
function addSkill(resume: Resume, onChange: (r: Resume) => void) {
  onChange({ ...resume, skills: [...resume.skills, { id: `skill-${Date.now()}`, name: "", items: [] }] });
}
function addAdditionalSection(resume: Resume, onChange: (r: Resume) => void) {
  onChange({
    ...resume,
    additionalSections: [
      ...(resume.additionalSections ?? []),
      { id: `sec-${Date.now()}`, heading: "", bullets: [] },
    ],
  });
}

