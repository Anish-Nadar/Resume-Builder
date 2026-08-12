/**
 * Generates a simple test PDF for verifying the upload API.
 * Run: node scripts/generate-test-pdf.js
 */
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputPath = path.join(__dirname, 'test-resume.pdf');

const doc = new PDFDocument();
doc.pipe(fs.createWriteStream(outputPath));

doc.fontSize(24).text('John Doe', { align: 'center' });
doc.moveDown();
doc.fontSize(14).text('Software Engineer');
doc.moveDown();
doc.fontSize(12).text('Email: john.doe@example.com');
doc.text('Phone: +1-555-123-4567');
doc.text('Location: San Francisco, CA');
doc.moveDown();
doc.fontSize(16).text('Summary');
doc.moveDown();
doc.fontSize(12).text(
  'Experienced software engineer with 5+ years of experience in full-stack web development, specializing in React, Node.js, and cloud infrastructure.'
);
doc.moveDown();
doc.fontSize(16).text('Experience');
doc.moveDown();
doc.fontSize(12).text('Senior Software Engineer - TechCorp (2021 - Present)');
doc.text('• Led a team of 5 engineers building a SaaS platform');
doc.text('• Improved API response times by 40% through optimization');
doc.moveDown();
doc.fontSize(12).text('Software Engineer - StartupXYZ (2019 - 2021)');
doc.text('• Built customer-facing features using React and Node.js');
doc.text('• Implemented CI/CD pipelines reducing deployment time by 60%');
doc.moveDown();
doc.fontSize(16).text('Education');
doc.moveDown();
doc.fontSize(12).text('B.S. Computer Science - University of California, Berkeley');

doc.end();

console.log(`✅ Test PDF generated at ${outputPath}`);