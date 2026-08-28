"use client";

import React from "react";
import type { Resume } from "@/lib/types";

/**
 * Formats URLs to look clean and concise on resumes (e.g., "linkedin.com/in/username").
 */
function formatDisplayLink(val: string): string {
  return val.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/**
 * HTML preview that visually matches the Minimal template:
 * single-column, classic Times New Roman typography, uppercase underlined headings.
 */
export default function MinimalPreview({ resume, fontCss }: { resume: Resume; fontCss: string }) {
  const c = resume.contact;

  const contactItems: { key: string; label: string; href?: string }[] = [];
  if (c.email) contactItems.push({ key: "email", label: c.email, href: `mailto:${c.email}` });
  if (c.phone) contactItems.push({ key: "phone", label: c.phone });
  if (c.location) contactItems.push({ key: "loc", label: c.location });
  if (c.linkedin)
    contactItems.push({
      key: "in",
      label: formatDisplayLink(c.linkedin),
      href: c.linkedin.startsWith("http") ? c.linkedin : `https://${c.linkedin}`,
    });
  if (c.website)
    contactItems.push({
      key: "web",
      label: formatDisplayLink(c.website),
      href: c.website.startsWith("http") ? c.website : `https://${c.website}`,
    });

  return (
    <div style={{ ...page, fontFamily: fontCss }}>
      {/* Header */}
      {c.name ? <div style={name}>{c.name}</div> : null}
      {c.title ? <div style={title}>{c.title}</div> : null}
      <div style={headerRule}>
        {contactItems.length > 0 && (
          <div style={contactRow}>
            {contactItems.map((it, i) => (
              <span key={it.key} style={contactItemWrapper}>
                {i > 0 && <span style={contactSep}>|</span>}
                {it.href ? (
                  <a href={it.href} target="_blank" rel="noopener noreferrer" style={contactLink}>
                    {it.label}
                  </a>
                ) : (
                  <span style={contactItem}>{it.label}</span>
                )}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Summary */}
      {resume.summary ? (
        <div>
          <div style={sectionTitle}>Summary</div>
          <div style={bodyText}>{resume.summary}</div>
        </div>
      ) : null}

      {/* Experience */}
      {resume.experience.length > 0 && (
        <div>
          <div style={sectionTitle}>Experience</div>
          {resume.experience.map((e) => {
            const heading = [e.role, e.company].filter(Boolean);
            return (
              <div key={e.id} style={entry}>
                <div style={entryTop}>
                  <span>
                    <span style={entryTitle}>{heading[0]}</span>
                    {heading[1] ? <span style={entryOrg}>{`, ${heading[1]}`}</span> : null}
                  </span>
                  {(e.startDate || e.endDate) && (
                    <span style={entryDates}>
                      {[e.startDate, e.endDate].filter(Boolean).join(" – ")}
                    </span>
                  )}
                </div>
                {e.location ? <div style={entryMeta}>{e.location}</div> : null}
                {e.bullets.map((b, i) => (
                  <div key={i} style={bullet}>
                    <span style={bulletDot}>•</span>
                    <span style={bulletText}>{b}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Projects */}
      {resume.projects.length > 0 && (
        <div>
          <div style={sectionTitle}>Projects</div>
          {resume.projects.map((p) => (
            <div key={p.id} style={entry}>
              <div style={entryTop}>
                <span style={entryTitle}>
                  {p.name}
                  {p.link ? (
                    <a href={p.link.startsWith("http") ? p.link : `https://${p.link}`} target="_blank" rel="noopener noreferrer" style={contactLink}>
                      {` (${formatDisplayLink(p.link)})`}
                    </a>
                  ) : null}
                </span>
              </div>
              {p.description ? <div style={entryMeta}>{p.description}</div> : null}
              {p.bullets.map((b, i) => (
                <div key={i} style={bullet}>
                  <span style={bulletDot}>•</span>
                  <span style={bulletText}>{b}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {resume.education.length > 0 && (
        <div>
          <div style={sectionTitle}>Education</div>
          {resume.education.map((ed) => (
            <div key={ed.id} style={entry}>
              <div style={entryTop}>
                <span style={entryTitle}>{ed.institution}</span>
                {(ed.startDate || ed.endDate) && (
                  <span style={entryDates}>
                    {[ed.startDate, ed.endDate].filter(Boolean).join(" – ")}
                  </span>
                )}
              </div>
              {ed.degree ? <div style={entryOrg}>{ed.degree}</div> : null}
              {ed.detail ? <div style={entryMeta}>{ed.detail}</div> : null}
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {resume.skills.length > 0 && (
        <div>
          <div style={sectionTitle}>Skills</div>
          {resume.skills.map((s) => (
            <div key={s.id} style={skillRow}>
              {s.name ? <span style={skillLabel}>{s.name}: </span> : null}
              <span style={bodyText}>{s.items.join(", ")}</span>
            </div>
          ))}
        </div>
      )}

      {/* Additional */}
      {resume.additionalSections.map((sec) => (
        <div key={sec.id}>
          <div style={sectionTitle}>{sec.heading}</div>
          {sec.bullets.map((b, i) => (
            <div key={i} style={bullet}>
              <span style={bulletDot}>•</span>
              <span style={bulletText}>{b}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ── Inline styles with Times New Roman ──────────────────────────────────────
const INK = "#111111";
const BODY = "#222222";
const MUTE = "#555555";
const LINE = "#cccccc";

const page: React.CSSProperties = {
  fontFamily: '"Times New Roman", Times, Georgia, serif',
  fontSize: "10pt",
  lineHeight: 1.35,
  color: BODY,
};

const name: React.CSSProperties = {
  fontSize: "22pt",
  fontWeight: 700,
  color: INK,
  lineHeight: 1.15,
  letterSpacing: "0.2px",
};

const title: React.CSSProperties = {
  fontSize: "11pt",
  color: MUTE,
  marginTop: 2,
};

const headerRule: React.CSSProperties = {
  borderBottom: `1px solid ${LINE}`,
  marginTop: 8,
  paddingBottom: 7,
};

const contactRow: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "4px 0",
  marginTop: 4,
};

const contactItemWrapper: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  wordBreak: "break-word",
  overflowWrap: "anywhere",
};

const contactItem: React.CSSProperties = { fontSize: "9.5pt", color: MUTE };
const contactSep: React.CSSProperties = { fontSize: "9.5pt", color: LINE, margin: "0 6px" };
const contactLink: React.CSSProperties = { color: MUTE, textDecoration: "none" };

const sectionTitle: React.CSSProperties = {
  fontSize: "11pt",
  fontWeight: 700,
  color: INK,
  textTransform: "uppercase",
  letterSpacing: 1.2,
  borderBottom: `0.75px solid ${LINE}`,
  paddingBottom: 2,
  marginTop: 12,
  marginBottom: 6,
};

const bodyText: React.CSSProperties = { color: BODY, lineHeight: 1.35 };

const entry: React.CSSProperties = { marginBottom: 7 };

const entryTop: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-end",
};

const entryTitle: React.CSSProperties = { fontWeight: 700, fontSize: "10.5pt", color: INK };
const entryOrg: React.CSSProperties = { fontSize: "10.5pt", color: BODY };
const entryDates: React.CSSProperties = { fontSize: "9.5pt", color: MUTE, marginLeft: 10, whiteSpace: "nowrap" };
const entryMeta: React.CSSProperties = { fontSize: "9.5pt", color: MUTE, marginTop: 1 };

const bullet: React.CSSProperties = { display: "flex", marginTop: 2, alignItems: "flex-start" };
const bulletDot: React.CSSProperties = { width: 12, color: BODY, fontSize: "10pt", flexShrink: 0 };
const bulletText: React.CSSProperties = { flex: 1, color: BODY, wordBreak: "break-word" };

const skillRow: React.CSSProperties = { marginBottom: 3, lineHeight: 1.35 };
const skillLabel: React.CSSProperties = {
  fontWeight: 700,
  fontSize: "10pt",
  color: INK,
};
