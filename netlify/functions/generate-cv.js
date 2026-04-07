const {
  Document, Packer, Paragraph, TextRun, AlignmentType,
  LevelFormat, BorderStyle, TabStopType, WidthType, ShadingType,
  TableRow, TableCell, Table, VerticalAlign
} = require('docx');

// ─── helpers ────────────────────────────────────────────────────────────────

const BLUE  = "1F3864";
const DARK  = "111111";
const GRAY  = "555555";
const LGRAY = "888888";

function sectionTitle(text) {
  return new Paragraph({
    spacing: { before: 260, after: 100 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: BLUE, space: 1 } },
    children: [new TextRun({ text, bold: true, size: 24, font: "Calibri", color: BLUE, allCaps: true })]
  });
}

function twoColLine(left, right, leftBold = false) {
  return new Paragraph({
    spacing: { before: 60, after: 40 },
    tabStops: [{ type: TabStopType.RIGHT, position: 9026 }],
    children: [
      new TextRun({ text: left, font: "Calibri", size: 20, bold: leftBold, color: DARK }),
      new TextRun({ text: "\t", font: "Calibri", size: 20 }),
      new TextRun({ text: right, font: "Calibri", size: 20, color: LGRAY, italics: true })
    ]
  });
}

function normal(text, bold = false, italic = false, color = DARK, size = 20) {
  return new Paragraph({
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, font: "Calibri", size, bold, italics: italic, color })]
  });
}

function gap(space = 80) {
  return new Paragraph({ spacing: { before: space, after: 0 }, children: [new TextRun("")] });
}

function makeBullet(text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, font: "Calibri", size: 20, color: DARK })]
  });
}

// ─── build docx from parsed data ────────────────────────────────────────────

function buildDocx(data) {
  const children = [];

  // --- HEADER ---
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 60 },
    children: [new TextRun({ text: data.jobTitle || "PROFESSIONNEL", bold: true, size: 40, font: "Calibri", color: BLUE })]
  }));

  const contactParts = [];
  if (data.name)      contactParts.push(data.name);
  if (data.phone)     contactParts.push(data.phone);
  if (data.email)     contactParts.push(data.email);
  if (contactParts.length) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 30 },
      children: [new TextRun({ text: contactParts.join("  |  "), font: "Calibri", size: 20, color: GRAY })]
    }));
  }

  const linkParts = [];
  if (data.portfolio) linkParts.push("Portfolio : " + data.portfolio);
  if (data.github)    linkParts.push("GitHub : " + data.github);
  if (data.linkedin)  linkParts.push("LinkedIn : " + data.linkedin);
  if (linkParts.length) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 30 },
      children: [new TextRun({ text: linkParts.join("  |  "), font: "Calibri", size: 20, color: GRAY })]
    }));
  }

  const metaParts = [];
  if (data.fne)      metaParts.push("N° FNE : " + data.fne);
  if (data.location) metaParts.push(data.location);
  if (metaParts.length) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 30 },
      children: [new TextRun({ text: metaParts.join("  |  "), font: "Calibri", size: 20, color: GRAY })]
    }));
  }

  if (data.yearsExp) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 80, after: 40 },
      children: [new TextRun({ text: data.yearsExp, font: "Calibri", size: 20, color: DARK })]
    }));
  }

  children.push(gap(80));

  // --- ABOUT ---
  if (data.about) {
    children.push(sectionTitle("À PROPOS"));
    children.push(new Paragraph({
      spacing: { before: 80, after: 80 },
      children: [new TextRun({ text: data.about, font: "Calibri", size: 20, color: DARK })]
    }));
    children.push(gap(60));
  }

  // --- SKILLS ---
  if (data.skills && data.skills.length) {
    children.push(sectionTitle("DOMAINES DE COMPÉTENCE"));
    data.skills.forEach(s => children.push(makeBullet(s)));
    children.push(gap(60));
  }

  // --- EDUCATION ---
  if (data.education && data.education.length) {
    children.push(sectionTitle("FORMATION ACADÉMIQUE"));
    data.education.forEach(e => {
      children.push(twoColLine(`${e.year || ""} : ${e.degree}`, e.institution || "", true));
    });
    children.push(gap(60));
  }

  // --- PROFESSIONAL TRAINING ---
  if (data.professionalTraining && data.professionalTraining.length) {
    children.push(sectionTitle("FORMATION PROFESSIONNELLE"));
    data.professionalTraining.forEach(t => {
      children.push(twoColLine(`${t.duration || ""} : ${t.title}`, t.institution || "", true));
    });
    children.push(gap(60));
  }

  // --- INTERNSHIPS ---
  if (data.internships && data.internships.length) {
    children.push(sectionTitle("STAGES EN ENTREPRISE"));
    data.internships.forEach(i => {
      children.push(twoColLine(`${i.period || ""} : ${i.company}`, i.role || ""));
      if (i.tasks && i.tasks.length) {
        children.push(normal("Tâches effectuées", false, true, GRAY));
        i.tasks.forEach(t => children.push(makeBullet(t)));
      }
    });
    children.push(gap(60));
  }

  // --- EXPERIENCE ---
  if (data.experience && data.experience.length) {
    children.push(sectionTitle("EXPÉRIENCE PROFESSIONNELLE"));
    data.experience.forEach(exp => {
      children.push(twoColLine(`${exp.period || ""} : ${exp.company}`, exp.role || "", true));
      if (exp.tasks && exp.tasks.length) {
        children.push(normal("Tâches effectuées", false, true, GRAY));
        exp.tasks.forEach(t => children.push(makeBullet(t)));
      }
      if (exp.responsibility) {
        children.push(normal("Responsabilité : " + exp.responsibility, false, true, GRAY));
      }
    });
    children.push(gap(60));
  }

  // --- PROJECTS ---
  if (data.projects) {
    children.push(sectionTitle("PROJETS"));
    children.push(new Paragraph({
      spacing: { before: 80, after: 80 },
      children: [new TextRun({ text: data.projects, font: "Calibri", size: 20, color: DARK })]
    }));
    children.push(gap(60));
  }

  // --- DIVERS ---
  const diversItems = [];
  if (data.languages && data.languages.length)    diversItems.push({ label: "Langues", value: data.languages.join(", ") });
  if (data.associativeLife)                        diversItems.push({ label: "Vie associative", value: data.associativeLife });
  if (data.hobbies && data.hobbies.length)         diversItems.push({ label: "Loisirs", value: data.hobbies.join(", ") });
  if (data.license)                                diversItems.push({ label: "Permis", value: data.license });

  if (diversItems.length) {
    children.push(sectionTitle("DIVERS"));
    diversItems.forEach(d => {
      children.push(new Paragraph({
        spacing: { before: 60, after: 40 },
        children: [
          new TextRun({ text: d.label + " : ", font: "Calibri", size: 20, bold: true, color: DARK }),
          new TextRun({ text: d.value, font: "Calibri", size: 20, color: DARK })
        ]
      }));
    });
  }

  const doc = new Document({
    numbering: {
      config: [{
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 480, hanging: 240 } } }
        }]
      }]
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 }
        }
      },
      children
    }]
  });

  return doc;
}

// ─── main handler ────────────────────────────────────────────────────────────

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST')   return { statusCode: 405, headers, body: 'Method not allowed' };

  try {
    const body = JSON.parse(event.body);
    const { cvData, format } = body;

    if (!cvData) return { statusCode: 400, headers, body: JSON.stringify({ error: 'No CV data provided' }) };

    const doc  = buildDocx(cvData);
    const buf  = await Packer.toBuffer(doc);
    const b64  = buf.toString('base64');

    if (format === 'pdf') {
      // Return docx and let client know PDF conversion isn't available server-side on Netlify free
      // The docx will be returned, with a note
      return {
        statusCode: 200,
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          format: 'docx',
          data: b64,
          note: 'PDF conversion requires LibreOffice. Docx returned instead — open in Word and Save As PDF.'
        })
      };
    }

    return {
      statusCode: 200,
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: true, format: 'docx', data: b64 })
    };

  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message })
    };
  }
};
