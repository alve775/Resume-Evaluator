"use client";

import React from "react";
import type { Resume } from "@/lib/types";

function formatDisplayLink(val: string): string {
  return val.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/** HTML preview matching the Technical PDF template: skills-forward single-column serif. */
export default function TechnicalPreview({ resume, fontCss }: { resume: Resume; fontCss: string }) {
  const c = resume.contact;
  const contactItems: { key: string; label: string; href?: string }[] = [];
  if (c.email) contactItems.push({ key: "email", label: c.email, href: `mailto:${c.email}` });
  if (c.phone) contactItems.push({ key: "phone", label: c.phone });
  if (c.location) contactItems.push({ key: "loc", label: c.location });
  if (c.linkedin) contactItems.push({ key: "in", label: formatDisplayLink(c.linkedin), href: c.linkedin.startsWith("http") ? c.linkedin : `https://${c.linkedin}` });
  if (c.website) contactItems.push({ key: "web", label: formatDisplayLink(c.website), href: c.website.startsWith("http") ? c.website : `https://${c.website}` });

  return (
    <div style={{ ...page, fontFamily: fontCss }}>
      {c.name ? <div style={name}>{c.name}</div> : null}
      {c.title ? <div style={title}>{c.title}</div> : null}
      <div style={headerRule}>
        {contactItems.length > 0 && (
          <div style={contactRow}>
            {contactItems.map((it, i) => (
              <span key={it.key} style={contactWrap}>
                {i > 0 && <span style={contactSep}>|</span>}
                {it.href ? (<a href={it.href} target="_blank" rel="noopener noreferrer" style={contactLink}>{it.label}</a>) : (<span style={contactItem}>{it.label}</span>)}
              </span>
            ))}
          </div>
        )}
      </div>

      {resume.summary ? (<div><div style={sectionTitle}>Summary</div><div style={bodyText}>{resume.summary}</div></div>) : null}

      {resume.skills.length > 0 && (
        <div>
          <div style={sectionTitle}>Technical Skills</div>
          {resume.skills.map((s) => (
            <div key={s.id} style={skillRow}>
              {s.name ? <span style={skillLabel}>{s.name}: </span> : null}
              <span style={bodyText}>{s.items.join(", ")}</span>
            </div>
          ))}
        </div>
      )}

      {resume.experience.length > 0 && (
        <div>
          <div style={sectionTitle}>Experience</div>
          {resume.experience.map((e) => {
            const heading = [e.role, e.company].filter(Boolean);
            return (
              <div key={e.id} style={entry}>
                <div style={entryTop}>
                  <span><span style={entryTitle}>{heading[0]}</span>{heading[1] ? <span style={entryOrg}>{`, ${heading[1]}`}</span> : null}</span>
                  {(e.startDate || e.endDate) && <span style={entryDates}>{[e.startDate, e.endDate].filter(Boolean).join(" – ")}</span>}
                </div>
                {e.location ? <div style={entryMeta}>{e.location}</div> : null}
                {e.bullets.map((b, i) => (<div key={i} style={bullet}><span style={bulletDot}>•</span><span style={bulletText}>{b}</span></div>))}
              </div>
            );
          })}
        </div>
      )}

      {resume.projects.length > 0 && (
        <div>
          <div style={sectionTitle}>Projects</div>
          {resume.projects.map((p) => (
            <div key={p.id} style={entry}>
              <div style={entryTitle}>{p.name}{p.link ? <a href={p.link.startsWith("http") ? p.link : `https://${p.link}`} target="_blank" rel="noopener noreferrer" style={contactLink}>{` (${formatDisplayLink(p.link)})`}</a> : null}</div>
              {p.description ? <div style={entryMeta}>{p.description}</div> : null}
              {p.bullets.map((b, i) => (<div key={i} style={bullet}><span style={bulletDot}>•</span><span style={bulletText}>{b}</span></div>))}
            </div>
          ))}
        </div>
      )}

      {resume.education.length > 0 && (
        <div>
          <div style={sectionTitle}>Education</div>
          {resume.education.map((ed) => (
            <div key={ed.id} style={entry}>
              <div style={entryTop}>
                <span style={entryTitle}>{ed.institution}</span>
                {(ed.startDate || ed.endDate) && <span style={entryDates}>{[ed.startDate, ed.endDate].filter(Boolean).join(" – ")}</span>}
              </div>
              {ed.degree ? <div style={entryOrg}>{ed.degree}</div> : null}
              {ed.detail ? <div style={entryMeta}>{ed.detail}</div> : null}
            </div>
          ))}
        </div>
      )}

      {resume.additionalSections.map((sec) => (
        <div key={sec.id}>
          <div style={sectionTitle}>{sec.heading}</div>
          {sec.bullets.map((b, i) => (<div key={i} style={bullet}><span style={bulletDot}>•</span><span style={bulletText}>{b}</span></div>))}
        </div>
      ))}
    </div>
  );
}

const INK = "#111111", BODY = "#222222", MUTE = "#555555", LINE = "#cccccc";
const page: React.CSSProperties = { fontFamily: '"Times New Roman", Times, Georgia, serif', fontSize: "10pt", lineHeight: 1.36, color: BODY };
const name: React.CSSProperties = { fontSize: "21pt", fontWeight: 700, color: INK, lineHeight: 1.12 };
const title: React.CSSProperties = { fontSize: "11pt", color: MUTE, marginTop: 2 };
const headerRule: React.CSSProperties = { borderBottom: `1px solid ${LINE}`, marginTop: 7, paddingBottom: 6 };
const contactRow: React.CSSProperties = { display: "flex", flexWrap: "wrap", marginTop: 6 };
const contactWrap: React.CSSProperties = { display: "inline-flex", alignItems: "center", overflowWrap: "anywhere" };
const contactItem: React.CSSProperties = { fontSize: "9pt", color: MUTE };
const contactSep: React.CSSProperties = { fontSize: "9pt", color: LINE, margin: "0 5px" };
const contactLink: React.CSSProperties = { color: MUTE, textDecoration: "none" };
const sectionTitle: React.CSSProperties = { fontSize: "11pt", fontWeight: 700, color: INK, textTransform: "uppercase", letterSpacing: 1.1, borderBottom: `0.75px solid ${LINE}`, paddingBottom: 2, marginTop: 12, marginBottom: 6 };
const bodyText: React.CSSProperties = { color: BODY, lineHeight: 1.36 };
const entry: React.CSSProperties = { marginBottom: 7 };
const entryTop: React.CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "flex-end" };
const entryTitle: React.CSSProperties = { fontWeight: 700, fontSize: "10.5pt", color: INK };
const entryOrg: React.CSSProperties = { fontSize: "10.5pt", color: BODY };
const entryDates: React.CSSProperties = { fontSize: "9.5pt", color: MUTE, marginLeft: 10, whiteSpace: "nowrap" };
const entryMeta: React.CSSProperties = { fontSize: "9.5pt", color: MUTE, marginTop: 1 };
const bullet: React.CSSProperties = { display: "flex", marginTop: 2, alignItems: "flex-start" };
const bulletDot: React.CSSProperties = { width: 12, color: BODY, fontSize: "10pt", flexShrink: 0 };
const bulletText: React.CSSProperties = { flex: 1, color: BODY, overflowWrap: "anywhere" };
const skillRow: React.CSSProperties = { marginBottom: 3.5, lineHeight: 1.36 };
const skillLabel: React.CSSProperties = { fontWeight: 700, fontSize: "10pt", color: INK };
