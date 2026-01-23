import mammoth from "mammoth";
const WordExtractor = require("word-extractor");
const pdf = require("pdf-extraction");
import { getAllSkillsFromDb } from "./skill.service";

interface MulterFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
}

const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi;
const phoneRegex =
  /(?:\+?\d{1,3}[-\s.]?)?\(?\d{3}\)?[-\s.]?\d{3}[-\s.]?\d{4,6}/g;

const COMMON_LOCATIONS = [
  "bangalore",
  "bengaluru",
  "mumbai",
  "delhi",
  "hyderabad",
  "pune",
  "chennai",
  "gurgaon",
  "gurugram",
  "noida",
  "faridabad",
  "kolkata",
  "ahmedabad",
  "jaipur",
  "chandigarh",
  "indore",
  "lucknow",
  "kochi",
  "trivandrum",
  "raipur",
  "ranchi",
  "dehradun",
  "goa",
  "surat",
  "bihar",
  "nagpur",
  "patna",
  "bhopal",
  "vadodara",
  "ludhiana",
  "agra",
  "nashik",
  "kanpur",
  "visakhapatnam",
  "new york",
  "london",
  "singapore",
  "dubai",
  "san francisco",
  "berlin",
  "toronto",
  "sydney",
];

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

// helper to remove prefixes like "Name:", "Candidate Name:"
function cleanNameString(line: string): string {
  return line
    .replace(/^(name|candidate name|full name|student name)\s*[:\-\.]\s*/i, "")
    .trim();
}

function isValidName(line: string): boolean {
  const cleanLine = line.trim();
  const lowerLine = cleanLine.toLowerCase();

  const invalidWords = [
    "resume",
    "curriculum",
    "vitae",
    "cv",
    "bio",
    "profile",
    "summary",
    "contact",
    "professional profile",
    "professional summary",
    "experience",
    "work experience",
    "education",
    "skills",
    "projects",
    "personal details",
    "declaration",
    "languages",
    "hobbies",
    "objective",
    "career",
    "achievements",
    "activities",
    "references",
    "name",
    "email",
    "phone",
    "mobile",
    "address",
    "linkedin",
    "github",
  ];

  if (invalidWords.includes(lowerLine)) return false;

  if (cleanLine.length < 2 || cleanLine.length > 50) return false;

  const nameRegex = /^[a-zA-Z\s.'-]+$/;

  return nameRegex.test(cleanLine);
}

function extractLocation(text: string): string | null {
  const lowerText = text.toLowerCase();
  for (const city of COMMON_LOCATIONS) {
    if (lowerText.includes(city)) {
      return city.charAt(0).toUpperCase() + city.slice(1);
    }
  }
  return null;
}

// extract skills from resume text
async function extractSkillsFromDB(text: string): Promise<string[]> {
  const lowerText = text.toLowerCase();
  const foundSkills = new Set<string>();

  try {
    const dbSkills = await getAllSkillsFromDb();

    for (const skill of dbSkills) {
      const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      let regex;
      // check a single-letter skill like "C", "R", "V"
      if (skill.length === 1) {
        regex = new RegExp(
          `(?<!\\.)\\b${escapedSkill.toLowerCase()}\\b(?!\\.)`,
          "i"
        );
      } else {
        // Standard Regex for multi-letter skills ("Java", "C++")
        regex = new RegExp(`\\b${escapedSkill.toLowerCase()}\\b`, "i");
      }

      if (regex.test(lowerText)) {
        foundSkills.add(skill);
      }
    }
  } catch (error) {
    console.error("Error extracting skills from DB:", error);
  }

  return Array.from(foundSkills);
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

  // 1 look for explicit "Name:" lines
  if (lines.length > 0) {
    for (const line of lines) {
      if (line.match(/^(name|candidate name)\s*[:\-]/i)) {
        const cleaned = cleanNameString(line);
        if (isValidName(cleaned)) {
          _name = cleaned;
          break;
        }
      }
    }
    // 2 look for line before email
    if (_name === "Could not determine name" && emailMatch && emailMatch[0]) {
      const emailIndexInText = text.indexOf(emailMatch[0]);
      if (emailIndexInText > 0) {
        const textBeforeEmail = text.substring(0, emailIndexInText).trim();
        const linesBefore = textBeforeEmail
          .split(/\r?\n/)
          .map((l) => cleanNameString(l.trim()))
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

    // 3 fallback to first few lines (Lowest Priority)
    if (_name === "Could not determine name") {
      for (let i = 0; i < Math.min(lines.length, 10); i++) {
        const cleaned = cleanNameString(lines[i]);
        if (isValidName(cleaned)) {
          _name = cleaned;
          break;
        }
      }
    }
  }

  const extractedLocation = extractLocation(text);
  const extractedSkills = await extractSkillsFromDB(text);

  return {
    name: _name,
    email: emailMatch ? emailMatch[0] : null,
    contact: T ? T.replace(/\D+/g, "") : null,
    location: extractedLocation,
    skills: extractedSkills,
  };
}
