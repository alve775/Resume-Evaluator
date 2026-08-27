import { Document, Packer, Paragraph, TextRun } from 'docx';
import fs from 'fs';
const doc = new Document({ sections: [{ children: [
  new Paragraph({ children: [new TextRun({ text: 'Alex Johnson', bold: true, size: 40 })] }),
  new Paragraph('Software Engineer'),
  new Paragraph('alex.johnson@email.com  |  (555) 123-4567  |  Seattle, WA'),
  new Paragraph({ text: 'SUMMARY' }),
  new Paragraph('Full-stack engineer with 6 years building scalable web applications. Strong background in React, Node.js and cloud infrastructure, focused on performance and reliability.'),
  new Paragraph({ text: 'EXPERIENCE' }),
  new Paragraph('Senior Software Engineer  -  Acme Corp'),
  new Paragraph('2019 - Present'),
  new Paragraph('- Led a team of 5 to migrate a monolith to microservices, cutting deploy time 40%.'),
  new Paragraph('- Built a real-time analytics dashboard used by 10k daily users.'),
  new Paragraph('Frontend Engineer  -  Beta Inc'),
  new Paragraph('2016 - 2019'),
  new Paragraph('- Developed React components adopted across 3 product lines.'),
  new Paragraph({ text: 'EDUCATION' }),
  new Paragraph('B.S. Computer Science, University of Washington, 2012 - 2016'),
  new Paragraph({ text: 'SKILLS' }),
  new Paragraph('Languages: JavaScript, TypeScript, Python'),
  new Paragraph('Tools: React, Node.js, Docker, AWS'),
]} ]});
const buf = await Packer.toBuffer(doc);
fs.writeFileSync('/tmp/sample.docx', buf);
console.log('wrote /tmp/sample.docx', buf.length, 'bytes');
