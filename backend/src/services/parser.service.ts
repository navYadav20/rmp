import mammoth from "mammoth";
const WordExtractor = require("word-extractor");
const pdf = require("pdf-extraction");

interface MulterFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
}

const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
const phoneRegex =
  /(?:\+?\d{1,3}[-\s.]?)?\(?\d{3}\)?[-\s.]?\d{3}[-\s.]?\d{4,6}/g; //(\(?\d{3}\)?[\s\.-]?\d{3}[\s\.-]?\d{4})

async function extractText(file: MulterFile): Promise<string> {
  if (file.mimetype === "application/pdf") {
    const data = await pdf(file.buffer);
    return data.text;
  } else if (
    file.mimetype ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const data = await mammoth.extractRawText({ buffer: file.buffer });
    return data.value;
  } else if (file.mimetype === "application/msword") {
    const extractor = new WordExtractor();
    const extracted = await extractor.extract(file.buffer);
    return extracted.getBody();
  } else {
    throw new Error(
      "Unsupported file type. Only PDF, DOC and DOCX are allowed."
    );
  }
}

function isValidName(line: string): boolean {
  const cleanLine = line.trim();
  if (cleanLine.length < 2 || cleanLine.length > 50) return false;
  const nameRegex = /^[a-zA-Z\s.-]+$/;
  
  return nameRegex.test(cleanLine);
}

export async function parseResumeText(file: any) {
  const text = await extractText(file);

  const emailMatch = text.match(emailRegex);
  const phoneMatch = text.match(phoneRegex);

  const T = phoneMatch
    ? phoneMatch.sort((a, b) => b.length - a.length)[0]
    : null;

  let _name = "Could not determine name";

  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length > 0) {
    for (let i = 0; i < Math.min(lines.length, 10); i++) {
        if (isValidName(lines[i])) {
            _name = lines[i];
            break;
        }
    }

    if (emailMatch && emailMatch[0]) {
      const emailIndexInText = text.indexOf(emailMatch[0]);
      if (emailIndexInText > 0) {
        const textBeforeEmail = text.substring(0, emailIndexInText).trim();
        const linesBefore = textBeforeEmail
          .split(/\r?\n/).map(l => l.trim())
          .filter((l) => l.length > 0);
        if (linesBefore.length > 0) {
         for (let i = linesBefore.length - 1; i >= 0; i--) {
            const potentialName = linesBefore[i];
            
            if (isValidName(potentialName)) {
              _name = potentialName;
              break; 
            }
          }
        }
      }
    }
  }

  // if (_name.length > 50) {
  //   _name = "Name too long to determine";
  // }

  return {
    name: _name,
    email: emailMatch ? emailMatch[0] : null,
    contact: T ? T.replace(/\D+/g, "") : null,
  };
}