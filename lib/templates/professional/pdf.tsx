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

// ── Plain two-column ───────────────────────────────────────────────────────
const INK = "#111111";
const BODY = "#222222";
const MUTE = "#555555";
const LINE = "#cccccc";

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

    // Header (full width, above the columns)
    name: { fontSize: 22, fontFamily: font.bold, color: INK, lineHeight: 1.15 },
    title: { fontSize: 11, color: MUTE, marginTop: 2 },
    headerRule: { borderBottomWidth: 1, borderBottomColor: LINE, marginTop: 8, marginBottom: 12 },

    // Columns
    columns: { flexDirection: "row" },
    rail: { width: "32%", paddingRight: 14, borderRightWidth: 0.75, borderRightColor: LINE },
    main: { width: "68%", paddingLeft: 16 },

    // Headings
    sectionTitle: {
      fontFamily: font.bold,
      color: INK,
      textTransform: "uppercase",
      letterSpacing: 1.1,
      borderBottomWidth: 0.75,
      borderBottomColor: LINE,
      paddingBottom: 2,
    },
    mainHead: { fontSize: 11, marginTop: 12, marginBottom: 6 },
    railHead: { fontSize: 9.5, marginTop: 12, marginBottom: 5 },
    railHeadFirst: { fontSize: 9.5, marginTop: 0, marginBottom: 5 },

    // Rail content
    railText: { fontSize: 9.5, color: BODY, marginBottom: 3, lineHeight: 1.3 },
    railMuted: { fontSize: 9, color: MUTE, marginBottom: 2 },
    railLabel: { fontSize: 9.5, fontFamily: font.bold, color: INK, marginTop: 3 },
    railLink: { color: BODY, textDecoration: "none" },

    // Main content
    summaryText: { color: BODY, lineHeight: 1.35 },
    entry: { marginBottom: 7 },
    entryTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
    entryTitle: { fontFamily: font.bold, fontSize: 10.5, color: INK },
    entryOrg: { fontFamily: font.regular, fontSize: 10.5, color: BODY },
    entryDates: { fontSize: 9.5, color: MUTE, marginLeft: 10 },
    projMeta: { fontSize: 9.5, color: MUTE, marginTop: 1 },
    bullet: { flexDirection: "row", marginTop: 2 },
    bulletDot: { width: 12, color: BODY, fontSize: 10 },
    bulletText: { flex: 1, color: BODY, lineHeight: 1.35 },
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
      {item.bullets.map((b, i) => (
        <Bullet key={i} styles={styles}>{b}</Bullet>
      ))}
    </View>
  );
}

export function ProfessionalPdfView({ resume, font }: { resume: Resume; font: PdfFontPair }) {
  const styles = makeStyles(font);
  const c = resume.contact;
  const contactItems: { key: string; label: string; href?: string }[] = [];
  if (c.email) contactItems.push({ key: "email", label: c.email, href: `mailto:${c.email}` });
  if (c.phone) contactItems.push({ key: "phone", label: c.phone });
  if (c.location) contactItems.push({ key: "loc", label: c.location });
  if (c.linkedin)
    contactItems.push({ key: "in", label: formatDisplayLink(c.linkedin), href: c.linkedin.startsWith("http") ? c.linkedin : `https://${c.linkedin}` });
  if (c.website)
    contactItems.push({ key: "web", label: formatDisplayLink(c.website), href: c.website.startsWith("http") ? c.website : `https://${c.website}` });

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {c.name ? <Text style={styles.name}>{c.name}</Text> : null}
        {c.title ? <Text style={styles.title}>{c.title}</Text> : null}
        <View style={styles.headerRule} />

        <View style={styles.columns}>
          <View style={styles.rail}>
            {contactItems.length ? (
              <View>
                <Text style={[styles.sectionTitle, styles.railHeadFirst]}>Contact</Text>
                {contactItems.map((it) =>
                  it.href ? (
                    <Link key={it.key} src={it.href} style={[styles.railText, styles.railLink]}>{it.label}</Link>
                  ) : (
                    <Text key={it.key} style={styles.railText}>{it.label}</Text>
                  ),
                )}
              </View>
            ) : null}

            {resume.skills.length ? (
              <View>
                <Text style={[styles.sectionTitle, contactItems.length ? styles.railHead : styles.railHeadFirst]}>Skills</Text>
                {resume.skills.map((s) => (
                  <View key={s.id} style={{ marginBottom: 4 }}>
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
                      <Text style={styles.railMuted}>{[ed.startDate, ed.endDate].filter(Boolean).join(" – ")}</Text>
                    ) : null}
                    {ed.detail ? <Text style={styles.railMuted}>{ed.detail}</Text> : null}
                  </View>
                ))}
              </View>
            ) : null}
          </View>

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
                  <Exp key={e.id} item={e} styles={styles} />
                ))}
              </View>
            ) : null}

            {resume.projects.length ? (
              <View>
                <Text style={[styles.sectionTitle, styles.mainHead]}>Projects</Text>
                {resume.projects.map((p) => (
                  <View key={p.id} style={styles.entry} wrap={false}>
                    <View style={styles.entryTop}>
                      <Text style={styles.entryTitle}>
                        {p.name}
                        {p.link ? (
                          <Link src={p.link.startsWith("http") ? p.link : `https://${p.link}`} style={styles.railLink}>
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
            ) : null}

            {resume.additionalSections.map((sec) => (
              <View key={sec.id}>
                <Text style={[styles.sectionTitle, styles.mainHead]}>{sec.heading}</Text>
                {sec.bullets.map((b, i) => (
                  <Bullet key={i} styles={styles}>{b}</Bullet>
                ))}
              </View>
            ))}
          </View>
        </View>
      </Page>
    </Document>
  );
}
