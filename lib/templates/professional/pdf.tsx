import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Link,
} from "@react-pdf/renderer";
import type { Resume, Experience } from "@/lib/types";

// ── Plain two-column ──────────────────────────────────────────────────────
// Same plain, monochrome language as the minimal template, in a light
// two-column layout: a slim left rail (contact / skills / education) beside a
// main column (summary / experience / projects / everything else). No dark
// sidebar, no accent — denser than minimal, for content-heavier resumes.
const INK = "#1a1a1a";
const BODY = "#333333";
const MUTE = "#666666";
const LINE = "#cccccc";

const styles = StyleSheet.create({
  page: {
    paddingVertical: 38,
    paddingHorizontal: 44,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    lineHeight: 1.32,
    color: BODY,
  },

  // Header (full width, above the columns)
  name: { fontSize: 20, fontFamily: "Helvetica-Bold", color: INK, lineHeight: 1.12 },
  title: { fontSize: 10.5, color: MUTE, marginTop: 2 },
  headerRule: {
    borderBottomWidth: 1,
    borderBottomColor: LINE,
    marginTop: 7,
    marginBottom: 12,
  },

  // Columns
  columns: { flexDirection: "row" },
  rail: { width: "33%", paddingRight: 14, borderRightWidth: 0.75, borderRightColor: LINE },
  main: { width: "67%", paddingLeft: 16 },

  // Headings — shared style, two sizes
  sectionTitle: {
    fontFamily: "Helvetica-Bold",
    color: INK,
    textTransform: "uppercase",
    letterSpacing: 1,
    borderBottomWidth: 0.75,
    borderBottomColor: LINE,
    paddingBottom: 2.5,
  },
  mainHead: { fontSize: 10, marginTop: 11, marginBottom: 5 },
  railHead: { fontSize: 8.5, marginTop: 12, marginBottom: 5 },
  railHeadFirst: { fontSize: 8.5, marginTop: 0, marginBottom: 5 },

  // Rail content
  railText: { fontSize: 8.5, color: BODY, marginBottom: 2 },
  railMuted: { fontSize: 8.5, color: MUTE, marginBottom: 2 },
  railLabel: { fontSize: 8.5, fontFamily: "Helvetica-Bold", color: INK, marginTop: 3 },
  railLink: { color: BODY, textDecoration: "none" },

  // Main content
  summaryText: { color: BODY },
  entry: { marginBottom: 6 },
  entryTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  entryTitle: { fontFamily: "Helvetica-Bold", fontSize: 10, color: INK },
  entryOrg: { fontFamily: "Helvetica", fontSize: 10, color: BODY },
  entryDates: { fontSize: 9, color: MUTE, marginLeft: 10 },
  projMeta: { fontSize: 9, color: MUTE, marginTop: 1 },
  bullet: { flexDirection: "row", marginTop: 1.8 },
  bulletDot: { width: 11, color: BODY, fontSize: 9.5 },
  bulletText: { flex: 1, color: BODY },
});

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.bullet}>
      <Text style={styles.bulletDot}>•</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

function Exp({ item }: { item: Experience }) {
  const heading = [item.role, item.company].filter(Boolean);
  return (
    <View style={styles.entry} wrap={false}>
      <View style={styles.entryTop}>
        <Text style={styles.entryTitle}>
          {heading[0]}
          {heading[1] ? <Text style={styles.entryOrg}>{`, ${heading[1]}`}</Text> : null}
        </Text>
        {item.startDate || item.endDate ? (
          <Text style={styles.entryDates}>
            {[item.startDate, item.endDate].filter(Boolean).join(" – ")}
          </Text>
        ) : null}
      </View>
      {item.bullets.map((b, i) => (
        <Bullet key={i}>{b}</Bullet>
      ))}
    </View>
  );
}

export function ProfessionalPdfView({ resume }: { resume: Resume }) {
  const c = resume.contact;
  const contactItems: { key: string; value: string; href?: string }[] = [];
  if (c.email) contactItems.push({ key: "email", value: c.email, href: `mailto:${c.email}` });
  if (c.phone) contactItems.push({ key: "phone", value: c.phone });
  if (c.location) contactItems.push({ key: "loc", value: c.location });
  if (c.linkedin)
    contactItems.push({ key: "in", value: c.linkedin, href: c.linkedin.startsWith("http") ? c.linkedin : `https://${c.linkedin}` });
  if (c.website)
    contactItems.push({ key: "web", value: c.website, href: c.website.startsWith("http") ? c.website : `https://${c.website}` });

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        {c.name ? <Text style={styles.name}>{c.name}</Text> : null}
        {c.title ? <Text style={styles.title}>{c.title}</Text> : null}
        <View style={styles.headerRule} />

        <View style={styles.columns}>
          {/* Left rail */}
          <View style={styles.rail}>
            {contactItems.length ? (
              <View>
                <Text style={[styles.sectionTitle, styles.railHeadFirst]}>Contact</Text>
                {contactItems.map((it) =>
                  it.href ? (
                    <Link key={it.key} src={it.href} style={[styles.railText, styles.railLink]}>
                      {it.value}
                    </Link>
                  ) : (
                    <Text key={it.key} style={styles.railText}>
                      {it.value}
                    </Text>
                  ),
                )}
              </View>
            ) : null}

            {resume.skills.length ? (
              <View>
                <Text style={[styles.sectionTitle, contactItems.length ? styles.railHead : styles.railHeadFirst]}>
                  Skills
                </Text>
                {resume.skills.map((s) => (
                  <View key={s.id}>
                    {s.name ? <Text style={styles.railLabel}>{s.name}</Text> : null}
                    <Text style={styles.railText}>{s.items.join(", ")}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {resume.education.length ? (
              <View>
                <Text style={[styles.sectionTitle, styles.railHead]}>Education</Text>
                {resume.education.map((ed) => (
                  <View key={ed.id} style={{ marginBottom: 4 }}>
                    <Text style={styles.railLabel}>{ed.institution}</Text>
                    {ed.degree ? <Text style={styles.railText}>{ed.degree}</Text> : null}
                    {ed.startDate || ed.endDate ? (
                      <Text style={styles.railMuted}>
                        {[ed.startDate, ed.endDate].filter(Boolean).join(" – ")}
                      </Text>
                    ) : null}
                    {ed.detail ? <Text style={styles.railMuted}>{ed.detail}</Text> : null}
                  </View>
                ))}
              </View>
            ) : null}
          </View>

          {/* Main column */}
          <View style={styles.main}>
            {resume.summary ? (
              <View>
                <Text style={[styles.sectionTitle, { ...styles.mainHead, marginTop: 0 }]}>Summary</Text>
                <Text style={styles.summaryText}>{resume.summary}</Text>
              </View>
            ) : null}

            {resume.experience.length ? (
              <View>
                <Text style={[styles.sectionTitle, styles.mainHead]}>Experience</Text>
                {resume.experience.map((e) => (
                  <Exp key={e.id} item={e} />
                ))}
              </View>
            ) : null}

            {resume.projects.length ? (
              <View>
                <Text style={[styles.sectionTitle, styles.mainHead]}>Projects</Text>
                {resume.projects.map((p) => (
                  <View key={p.id} style={styles.entry} wrap={false}>
                    <Text style={styles.entryTitle}>
                      {p.name}
                      {p.link ? (
                        <Link src={p.link} style={styles.railLink}>
                          {"  ↗"}
                        </Link>
                      ) : null}
                    </Text>
                    {p.description ? <Text style={styles.projMeta}>{p.description}</Text> : null}
                    {p.bullets.map((b, i) => (
                      <Bullet key={i}>{b}</Bullet>
                    ))}
                  </View>
                ))}
              </View>
            ) : null}

            {resume.additionalSections.map((sec) => (
              <View key={sec.id}>
                <Text style={[styles.sectionTitle, styles.mainHead]}>{sec.heading}</Text>
                {sec.bullets.map((b, i) => (
                  <Bullet key={i}>{b}</Bullet>
                ))}
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}
