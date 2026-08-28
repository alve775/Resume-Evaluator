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
import type { PdfFontPair } from "../fonts";

// ── Plain, minimal, professional ───────────────────────────────────────────
const INK = "#111111"; // name + headings
const BODY = "#222222"; // body copy
const MUTE = "#555555"; // dates, contact, secondary
const LINE = "#cccccc"; // hairlines

function formatDisplayLink(val: string): string {
  return val.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

const makeStyles = (font: PdfFontPair) =>
  StyleSheet.create({
    page: {
      paddingVertical: 36,
      paddingHorizontal: 44,
      fontFamily: font.regular,
      fontSize: 10,
      lineHeight: 1.35,
      color: BODY,
    },

    // Header
    name: { fontSize: 22, fontFamily: font.bold, color: INK, lineHeight: 1.15 },
    title: { fontSize: 11, color: MUTE, marginTop: 2 },
    headerRule: { borderBottomWidth: 1, borderBottomColor: LINE, marginTop: 8, paddingBottom: 6 },
    contactRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
    contactItem: { fontSize: 9.5, color: MUTE },
    contactSep: { fontSize: 9.5, color: LINE, marginHorizontal: 6 },
    contactLink: { color: MUTE, textDecoration: "none" },

    // Section heading
    sectionTitle: {
      fontSize: 11,
      fontFamily: font.bold,
      color: INK,
      textTransform: "uppercase",
      letterSpacing: 1.2,
      borderBottomWidth: 0.75,
      borderBottomColor: LINE,
      paddingBottom: 2,
      marginTop: 12,
      marginBottom: 6,
    },

    summaryText: { color: BODY, lineHeight: 1.35 },

    // Entries
    entry: { marginBottom: 7 },
    entryTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
    entryTitle: { fontFamily: font.bold, fontSize: 10.5, color: INK },
    entryOrg: { fontFamily: font.regular, fontSize: 10.5, color: BODY },
    entryDates: { fontSize: 9.5, color: MUTE, marginLeft: 10 },
    entryMeta: { fontSize: 9.5, color: MUTE, marginTop: 1 },
    projMeta: { fontSize: 9.5, color: MUTE, marginTop: 1 },

    // Bullets
    bullet: { flexDirection: "row", marginTop: 2 },
    bulletDot: { width: 12, color: BODY, fontSize: 10 },
    bulletText: { flex: 1, color: BODY, lineHeight: 1.35 },

    // Skills
    skillRow: { marginBottom: 3, lineHeight: 1.35 },
    skillLabel: { fontFamily: font.bold, fontSize: 10, color: INK },
    skillItems: { color: BODY },
  });

type Styles = ReturnType<typeof makeStyles>;

function Bullet({ children, styles }: { children: React.ReactNode; styles: Styles }) {
  return (
    <View style={styles.bullet}>
      <Text style={styles.bulletDot}>•</Text>
      <Text style={styles.bulletText}>{children}</Text>
    </View>
  );
}

function Header({ resume, styles }: { resume: Resume; styles: Styles }) {
  const c = resume.contact;
  const items: { key: string; label: string; href?: string }[] = [];
  if (c.email) items.push({ key: "email", label: c.email, href: `mailto:${c.email}` });
  if (c.phone) items.push({ key: "phone", label: c.phone });
  if (c.location) items.push({ key: "loc", label: c.location });
  if (c.linkedin)
    items.push({ key: "in", label: formatDisplayLink(c.linkedin), href: c.linkedin.startsWith("http") ? c.linkedin : `https://${c.linkedin}` });
  if (c.website)
    items.push({ key: "web", label: formatDisplayLink(c.website), href: c.website.startsWith("http") ? c.website : `https://${c.website}` });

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
                  <Link src={it.href} style={[styles.contactItem, styles.contactLink]}>{it.label}</Link>
                ) : (
                  <Text style={styles.contactItem}>{it.label}</Text>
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

function Exp({ item, styles }: { item: Experience; styles: Styles }) {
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
        <Bullet key={i} styles={styles}>{b}</Bullet>
      ))}
    </View>
  );
}

export function MinimalPdfView({ resume, font }: { resume: Resume; font: PdfFontPair }) {
  const styles = makeStyles(font);
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <Header resume={resume} styles={styles} />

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
              <Exp key={e.id} item={e} styles={styles} />
            ))}
          </View>
        )}

        {resume.projects.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Projects</Text>
            {resume.projects.map((p) => (
              <View key={p.id} style={styles.entry} wrap={false}>
                <View style={styles.entryTop}>
                  <Text style={styles.entryTitle}>
                    {p.name}
                    {p.link ? (
                      <Link src={p.link.startsWith("http") ? p.link : `https://${p.link}`} style={styles.contactLink}>
                        {` (${formatDisplayLink(p.link)})`}
                      </Link>
                    ) : null}
                  </Text>
                </View>
                {p.description ? <Text style={styles.projMeta}>{p.description}</Text> : null}
                {p.bullets.map((b, i) => (
                  <Bullet key={i} styles={styles}>{b}</Bullet>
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
                <Text>
                  {s.name ? <Text style={styles.skillLabel}>{`${s.name}: `}</Text> : null}
                  <Text style={styles.skillItems}>{s.items.join(", ")}</Text>
                </Text>
              </View>
            ))}
          </View>
        )}

        {resume.additionalSections.map((sec) => (
          <View key={sec.id}>
            <Text style={styles.sectionTitle}>{sec.heading}</Text>
            {sec.bullets.map((b, i) => (
              <Bullet key={i} styles={styles}>{b}</Bullet>
            ))}
          </View>
        ))}
      </Page>
    </Document>
  );
}
