"use client";

import React from "react";
import type { Resume } from "@/lib/types";

function formatDisplayLink(val: string): string {
  return val.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/**
 * HTML preview that visually matches the Professional template:
 * two-column layout with Times New Roman serif typography,
 * slim left rail (contact, skills, education) + main content column.
 */
export default function ProfessionalPreview({ resume, fontCss }: { resume: Resume; fontCss: string }) {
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
      {/* Header — full width */}
      {c.name ? <div style={nameStyle}>{c.name}</div> : null}
      {c.title ? <div style={titleStyle}>{c.title}</div> : null}
      <div style={headerRule} />

      {/* Two-column body */}
      <div style={columns}>
        {/* Left rail */}
        <div style={rail}>
          {contactItems.length > 0 && (
            <div style={railSection}>
              <div style={railHeadFirst}>Contact</div>
              {contactItems.map((it) =>
                it.href ? (
                  <a
                    key={it.key}
                    href={it.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ ...railText, ...railLink }}
                  >
                    {it.label}
                  </a>
                ) : (
                  <div key={it.key} style={railText}>
                    {it.label}
                  </div>
                ),
              )}
            </div>
          )}

          {resume.skills.length > 0 && (
            <div style={railSection}>
              <div style={contactItems.length ? railHead : railHeadFirst}>Skills</div>
              {resume.skills.map((s) => (
                <div key={s.id} style={{ marginBottom: 6 }}>
                  {s.name ? <div style={railLabel}>{s.name}</div> : null}
                  <div style={railText}>{s.items.join(", ")}</div>
                </div>
              ))}
            </div>
          )}

          {resume.education.length > 0 && (
            <div style={railSection}>
              <div style={railHead}>Education</div>
              {resume.education.map((ed) => (
                <div key={ed.id} style={{ marginBottom: 6 }}>
                  <div style={railLabel}>{ed.institution}</div>
                  {ed.degree ? <div style={railText}>{ed.degree}</div> : null}
                  {(ed.startDate || ed.endDate) && (
                    <div style={railMuted}>
                      {[ed.startDate, ed.endDate].filter(Boolean).join(" – ")}
                    </div>
                  )}
                  {ed.detail ? <div style={railMuted}>{ed.detail}</div> : null}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main column */}
        <div style={main}>
          {resume.summary ? (
            <div>
              <div style={mainHeadFirst}>Summary</div>
              <div style={bodyText}>{resume.summary}</div>
            </div>
          ) : null}

          {resume.experience.length > 0 && (
            <div>
              <div style={mainHead}>Experience</div>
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

          {resume.projects.length > 0 && (
            <div>
              <div style={mainHead}>Projects</div>
              {resume.projects.map((p) => (
                <div key={p.id} style={entry}>
                  <div style={entryTop}>
                    <span style={entryTitle}>
                      {p.name}
                      {p.link ? (
                        <a
                          href={p.link.startsWith("http") ? p.link : `https://${p.link}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={railLink}
                        >
                          {` (${formatDisplayLink(p.link)})`}
                        </a>
                      ) : null}
                    </span>
                  </div>
                  {p.description ? <div style={projMeta}>{p.description}</div> : null}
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

          {resume.additionalSections.map((sec) => (
            <div key={sec.id}>
              <div style={mainHead}>{sec.heading}</div>
              {sec.bullets.map((b, i) => (
                <div key={i} style={bullet}>
                  <span style={bulletDot}>•</span>
                  <span style={bulletText}>{b}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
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

const nameStyle: React.CSSProperties = {
  fontSize: "22pt",
  fontWeight: 700,
  color: INK,
  lineHeight: 1.15,
};

const titleStyle: React.CSSProperties = {
  fontSize: "11pt",
  color: MUTE,
  marginTop: 2,
};

const headerRule: React.CSSProperties = {
  borderBottom: `1px solid ${LINE}`,
  marginTop: 8,
  marginBottom: 12,
};

const columns: React.CSSProperties = {
  display: "flex",
  flexDirection: "row",
  gap: 0,
};

const rail: React.CSSProperties = {
  width: "32%",
  paddingRight: 16,
  borderRight: `0.75px solid ${LINE}`,
  wordBreak: "break-word",
  overflowWrap: "anywhere",
  boxSizing: "border-box",
};

const main: React.CSSProperties = {
  width: "68%",
  paddingLeft: 18,
  wordBreak: "break-word",
  boxSizing: "border-box",
};

const railSection: React.CSSProperties = {
  marginBottom: 10,
};

// Section headings — shared base
const sectionTitleBase: React.CSSProperties = {
  fontWeight: 700,
  color: INK,
  textTransform: "uppercase",
  letterSpacing: 1.1,
  borderBottom: `0.75px solid ${LINE}`,
  paddingBottom: 2,
};

const mainHead: React.CSSProperties = {
  ...sectionTitleBase,
  fontSize: "11pt",
  marginTop: 12,
  marginBottom: 6,
};

const mainHeadFirst: React.CSSProperties = {
  ...sectionTitleBase,
  fontSize: "11pt",
  marginTop: 0,
  marginBottom: 6,
};

const railHead: React.CSSProperties = {
  ...sectionTitleBase,
  fontSize: "9.5pt",
  marginTop: 12,
  marginBottom: 5,
};

const railHeadFirst: React.CSSProperties = {
  ...sectionTitleBase,
  fontSize: "9.5pt",
  marginTop: 0,
  marginBottom: 5,
};

// Rail content
const railText: React.CSSProperties = {
  fontSize: "9.5pt",
  color: BODY,
  marginBottom: 3,
  display: "block",
  wordBreak: "break-word",
  overflowWrap: "anywhere",
};

const railMuted: React.CSSProperties = {
  fontSize: "9pt",
  color: MUTE,
  marginBottom: 2,
  wordBreak: "break-word",
};

const railLabel: React.CSSProperties = {
  fontSize: "9.5pt",
  fontWeight: 700,
  color: INK,
  marginTop: 3,
  marginBottom: 1,
};

const railLink: React.CSSProperties = {
  color: BODY,
  textDecoration: "none",
  wordBreak: "break-word",
  overflowWrap: "anywhere",
};

// Main content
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
const projMeta: React.CSSProperties = { fontSize: "9.5pt", color: MUTE, marginTop: 1 };

const bullet: React.CSSProperties = { display: "flex", marginTop: 2, alignItems: "flex-start" };
const bulletDot: React.CSSProperties = { width: 12, color: BODY, fontSize: "10pt", flexShrink: 0 };
const bulletText: React.CSSProperties = { flex: 1, color: BODY, wordBreak: "break-word" };
