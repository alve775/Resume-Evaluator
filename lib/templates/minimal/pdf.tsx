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

// ── Plain, minimal, professional ──────────────────────────────────────────
// One sans typeface (Helvetica), monochrome ink + grays, classic underlined
// section headings. No accent color, no decoration. ATS-safe single column.
const INK = "#1a1a1a"; // name + headings
const BODY = "#333333"; // body copy
const MUTE = "#666666"; // dates, contact, secondary
const LINE = "#cccccc"; // hairlines

const styles = StyleSheet.create({
  page: {
    paddingVertical: 38,
    paddingHorizontal: 46,
    fontFamily: "Helvetica",
    fontSize: 9.5,
    lineHeight: 1.32,
    color: BODY,
  },

  // Header
  name: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: INK,
    lineHeight: 1.12,
  },
  title: { fontSize: 10.5, color: MUTE, marginTop: 2 },
  headerRule: {
    borderBottomWidth: 1,
    borderBottomColor: LINE,
    marginTop: 7,
    paddingBottom: 6,
  },
  contactRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 6 },
  contactItem: { fontSize: 9, color: MUTE },
  contactSep: { fontSize: 9, color: LINE, marginHorizontal: 5 },
  contactLink: { color: MUTE, textDecoration: "none" },

  // Section heading (uppercase, letter-spaced, underlined)
  sectionTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: INK,
    textTransform: "uppercase",
    letterSpacing: 1,
    borderBottomWidth: 0.75,
    borderBottomColor: LINE,
    paddingBottom: 2.5,
    marginTop: 11,
    marginBottom: 5,
  },

  summaryText: { color: BODY },

  // Entries
  entry: { marginBottom: 6 },
  entryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  entryTitle: { fontFamily: "Helvetica-Bold", fontSize: 10, color: INK },
  entryOrg: { fontFamily: "Helvetica", fontSize: 10, color: BODY },
  entryDates: { fontSize: 9, color: MUTE, marginLeft: 10 },
  entryMeta: { fontSize: 9, color: MUTE, marginTop: 1 },
  projMeta: { fontSize: 9, color: MUTE, marginTop: 1 },

  // Bullets
  bullet: { flexDirection: "row", marginTop: 1.8 },
  bulletDot: { width: 11, color: BODY, fontSize: 9.5 },
  bulletText: { flex: 1, color: BODY },

  // Skills
  skillRow: { flexDirection: "row", marginBottom: 2.5 },
  skillLabel: {
    width: 104,
    fontFamily: "Helvetica-Bold",
    fontSize: 9.5,
    color: INK,
  },
  skillItems: { flex: 1, color: BODY },
});

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.bullet}>
      <Text style={styles.bulletDot}>•</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

function Header({ resume }: { resume: Resume }) {
  const c = resume.contact;
  const items: { key: string; value: string; href?: string }[] = [];
  if (c.email) items.push({ key: "email", value: c.email, href: `mailto:${c.email}` });
  if (c.phone) items.push({ key: "phone", value: c.phone });
  if (c.location) items.push({ key: "loc", value: c.location });
  if (c.linkedin)
    items.push({
      key: "in",
      value: c.linkedin,
      href: c.linkedin.startsWith("http") ? c.linkedin : `https://${c.linkedin}`,
    });
  if (c.website)
    items.push({
      key: "web",
      value: c.website,
      href: c.website.startsWith("http") ? c.website : `https://${c.website}`,
    });

  return (
    <View>
      {c.name ? <Text style={styles.name}>{c.name}</Text> : null}
      {c.title ? <Text style={styles.title}>{c.title}</Text> : null}
      {items.length ? (
        <View style={styles.headerRule}>
          <View style={styles.contactRow}>
            {items.map((it, i) => (
              <React.Fragment key={it.key}>
                {i > 0 ? <Text style={styles.contactSep}>|</Text> : null}
                {it.href ? (
                  <Link src={it.href} style={[styles.contactItem, styles.contactLink]}>
                    {it.value}
                  </Link>
                ) : (
                  <Text style={styles.contactItem}>{it.value}</Text>
                )}
              </React.Fragment>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.headerRule} />
      )}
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
      {item.location ? <Text style={styles.entryMeta}>{item.location}</Text> : null}
      {item.bullets.map((b, i) => (
        <Bullet key={i}>{b}</Bullet>
      ))}
    </View>
  );
}

export function MinimalPdfView({ resume }: { resume: Resume }) {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <Header resume={resume} />

        {resume.summary ? (
          <View>
            <Text style={styles.sectionTitle}>Summary</Text>
            <Text style={styles.summaryText}>{resume.summary}</Text>
          </View>
        ) : null}

        {resume.experience.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Experience</Text>
            {resume.experience.map((e) => (
              <Exp key={e.id} item={e} />
            ))}
          </View>
        )}

        {resume.projects.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Projects</Text>
            {resume.projects.map((p) => (
              <View key={p.id} style={styles.entry} wrap={false}>
                <Text style={styles.entryTitle}>
                  {p.name}
                  {p.link ? (
                    <Link src={p.link} style={styles.contactLink}>
                      {"  ↗"}
                    </Link>
                  ) : null}
                </Text>
                {p.description ? (
                  <Text style={styles.projMeta}>{p.description}</Text>
                ) : null}
                {p.bullets.map((b, i) => (
                  <Bullet key={i}>{b}</Bullet>
                ))}
              </View>
            ))}
          </View>
        )}

        {resume.education.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Education</Text>
            {resume.education.map((ed) => (
              <View key={ed.id} style={styles.entry} wrap={false}>
                <View style={styles.entryTop}>
                  <Text style={styles.entryTitle}>{ed.institution}</Text>
                  {ed.startDate || ed.endDate ? (
                    <Text style={styles.entryDates}>
                      {[ed.startDate, ed.endDate].filter(Boolean).join(" – ")}
                    </Text>
                  ) : null}
                </View>
                {ed.degree ? <Text style={styles.entryOrg}>{ed.degree}</Text> : null}
                {ed.detail ? <Text style={styles.entryMeta}>{ed.detail}</Text> : null}
              </View>
            ))}
          </View>
        )}

        {resume.skills.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Skills</Text>
            {resume.skills.map((s) => (
              <View key={s.id} style={styles.skillRow}>
                {s.name ? <Text style={styles.skillLabel}>{s.name}</Text> : null}
                <Text style={styles.skillItems}>{s.items.join(", ")}</Text>
              </View>
            ))}
          </View>
        )}

        {resume.additionalSections.map((sec) => (
          <View key={sec.id}>
            <Text style={styles.sectionTitle}>{sec.heading}</Text>
            {sec.bullets.map((b, i) => (
              <Bullet key={i}>{b}</Bullet>
            ))}
          </View>
        ))}
      </Page>
    </Document>
  );
}
