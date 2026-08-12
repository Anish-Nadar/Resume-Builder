import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'

const cleanPdfText = (value = '') => String(value)
  .replace(/[\u2013\u2014]/g, '-')
  .replace(/[\u2022]/g, '-')
  .replace(/[\u2018\u2019]/g, "'")
  .replace(/[\u201C\u201D]/g, '"')
  .replace(/\s+/g, ' ')
  .trim()

/**
 * Export the structured resume data as a deliberately plain white document.
 * Unlike DOM/canvas exporting, this writes text directly into jsPDF, making
 * page breaks deterministic and keeping the content selectable/readable.
 */
export function exportPlainResumePdf(resume, filename = 'resume.pdf', opts = {}) {
  const { format = 'a4', marginMm = 16 } = opts
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format })
  const width = pdf.internal.pageSize.getWidth()
  const height = pdf.internal.pageSize.getHeight()
  const usableWidth = width - marginMm * 2
  const bottom = height - marginMm
  let y = marginMm

  const ensureSpace = (needed = 7) => {
    if (y + needed <= bottom) return
    pdf.addPage()
    y = marginMm
  }
  const writeLines = (text, size = 10, indent = 0, gap = 4) => {
    const value = cleanPdfText(text)
    if (!value) return
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(size)
    const lines = pdf.splitTextToSize(value, usableWidth - indent)
    const lineHeight = size * 0.46
    lines.forEach((line) => {
      ensureSpace(lineHeight)
      pdf.text(line, marginMm + indent, y)
      y += lineHeight
    })
    y += gap
  }
  const heading = (label) => {
    ensureSpace(12)
    y += 3
    pdf.setDrawColor(25, 25, 25)
    pdf.setLineWidth(0.35)
    pdf.line(marginMm, y, width - marginMm, y)
    y += 5
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(11)
    pdf.text(cleanPdfText(label).toUpperCase(), marginMm, y)
    y += 6
  }
  const entry = (main, detail, bullets = []) => {
    const header = [main, detail].filter(Boolean).join(' | ')
    if (header) {
      ensureSpace(8)
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(10)
      const lines = pdf.splitTextToSize(cleanPdfText(header), usableWidth)
      lines.forEach((line) => { ensureSpace(5); pdf.text(line, marginMm, y); y += 4.8 })
    }
    bullets.filter(Boolean).forEach((bullet) => writeLines(`- ${bullet}`, 9.5, 3, 1.5))
    y += 2
  }

  const p = resume.personal || {}
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(20)
  pdf.text(cleanPdfText(p.name || 'Resume'), marginMm, y)
  y += 8
  if (p.title) { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(11); pdf.text(cleanPdfText(p.title), marginMm, y); y += 6 }
  const contact = [p.email, p.phone, p.location, p.website, p.linkedin, p.github].filter(Boolean).map(cleanPdfText).join(' | ')
  writeLines(contact, 9, 0, 5)

  if (p.summary) { heading('Professional Summary'); writeLines(p.summary, 10, 0, 3) }
  if (resume.experience?.length) {
    heading('Experience')
    resume.experience.forEach((item) => entry(
      [item.role, item.company].filter(Boolean).join(' - '),
      [item.period, item.location].filter(Boolean).join(' | '),
      item.bullets || []
    ))
  }
  if (resume.education?.length) {
    heading('Education')
    resume.education.forEach((item) => entry(
      [item.degree, item.institution].filter(Boolean).join(' - '),
      [item.period, item.location].filter(Boolean).join(' | '),
      item.description ? [item.description] : []
    ))
  }
  if (resume.projects?.length) {
    heading('Projects')
    resume.projects.forEach((item) => entry(item.title, item.techStack?.join(', '), [item.description, item.link].filter(Boolean)))
  }
  if (resume.skills?.length) { heading('Skills'); writeLines(resume.skills.map((item) => item.name || item).filter(Boolean).join(' • '), 10, 0, 3) }
  if (resume.certifications?.length) {
    heading('Certifications')
    resume.certifications.forEach((item) => writeLines([item.name, item.issuer, item.year].filter(Boolean).join(' - '), 10, 0, 2))
  }
  ;(resume.customSections || []).forEach((section) => {
    heading(section.title || 'Additional Information')
    if (section.body) writeLines(section.body, 10, 0, 2)
    section.items?.forEach((item) => writeLines(`- ${item}`, 10, 3, 1))
  })

  const pages = pdf.getNumberOfPages()
  for (let page = 1; page <= pages; page += 1) {
    pdf.setPage(page)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(110, 110, 110)
    pdf.setFontSize(8)
    pdf.text(`${page} / ${pages}`, width / 2, height - 7, { align: 'center' })
    pdf.setTextColor(0, 0, 0)
  }
  pdf.save(filename)
  return { ok: true, method: 'plain-text', filename }
}

/**
 * ATS-safe PDF export.
 *
 * Strategy:
 *   1. Use jsPDF.html() with autoPaging='text' — produces a PDF with a real,
 *      selectable text layer (so ATS bots can extract keywords).
 *   2. On failure (templates with heavy gradients or unusual fonts), fall back
 *      to the html2canvas + addImage approach used previously.
 *
 * @param {HTMLElement} node     Root DOM node to export
 * @param {string}      filename Output filename
 * @param {object}      opts    { orientation, format, marginMm }
 * @returns {Promise<{ ok: boolean, method: 'text'|'canvas', filename: string }>}
 */
export async function exportAtsSafePdf(node, filename = 'resume.pdf', opts = {}) {
  const {
    orientation = 'portrait',
    format = 'a4',
    marginMm = 10,
  } = opts

  if (!node) throw new Error('exportAtsSafePdf: node is required')

  // Try text-layer path first
  try {
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format,
    })
    await pdf.html(node, {
      autoPaging: 'text',
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        windowWidth: node.scrollWidth,
      },
      margin: [marginMm, marginMm, marginMm, marginMm],
      width: format === 'letter' ? 195.9 : 190,
      windowWidth: node.scrollWidth,
    })
    pdf.save(filename)
    return { ok: true, method: 'text', filename }
  } catch (err) {
    // Fall through to canvas fallback
    console.warn('ATS PDF (text) failed, falling back to canvas raster:', err)
  }

  // Fallback: rasterize the whole node and slice into pages
  const canvas = await html2canvas(node, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    windowWidth: node.scrollWidth,
    windowHeight: node.scrollHeight,
  })

  const pdf = new jsPDF({ orientation, unit: 'mm', format })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const imgWidth = pageWidth
  const imgHeight = (canvas.height * imgWidth) / canvas.width
  const pageHeightInCanvas = (pageHeight * canvas.width) / pageWidth

  if (imgHeight <= pageHeight) {
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, imgWidth, imgHeight)
  } else {
    let yOffset = 0
    let pageIdx = 0
    while (yOffset < canvas.height) {
      const sliceHeight = Math.min(pageHeightInCanvas, canvas.height - yOffset)
      const pageCanvas = document.createElement('canvas')
      pageCanvas.width = canvas.width
      pageCanvas.height = sliceHeight
      const ctx = pageCanvas.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
      ctx.drawImage(canvas, 0, yOffset, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight)
      const imgData = pageCanvas.toDataURL('image/jpeg', 0.92)
      if (pageIdx > 0) pdf.addPage()
      pdf.addImage(
        imgData, 'JPEG', 0, 0,
        imgWidth,
        (sliceHeight * imgWidth) / canvas.width,
      )
      yOffset += sliceHeight
      pageIdx += 1
    }
  }
  pdf.save(filename)
  return { ok: true, method: 'canvas', filename }
}
