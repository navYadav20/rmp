"use client";
import { useState, useMemo } from "react";
import { X, Check } from "lucide-react";

// --- SKILL LIST ---
const SKILL_LIST = [
  // --- Programming Languages ---
  "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", "Go", "Rust", "Ruby",
  "PHP", "Swift", "Kotlin", "Scala", "Perl", "R", "MATLAB", "Dart", "Objective-C",
  "Shell Scripting", "Bash", "PowerShell",

  // --- Web Development ---
  "HTML", "CSS", "Tailwind CSS", "Bootstrap", "SASS", "LESS",
  "React", "Next.js", "Angular", "Vue.js", "Svelte", "Nuxt.js", "Ember.js",
  "Redux", "Zustand", "React Query", "jQuery", "Astro", "Lit",
  "Node.js", "Express", "Fastify", "NestJS",
  "REST APIs", "GraphQL", "tRPC", "WebSockets", "WebRTC",
  "JSON", "AJAX", "API Integration",

  // --- Backend Frameworks / Technologies ---
  "Spring Boot", "Django", "Flask", "FastAPI", "Laravel", "Ruby on Rails", "ASP.NET Core", "Hapi.js", "Koa.js", "Micronaut", "Quarkus",

  // --- Databases & Data Engineering ---
  "SQL", "PostgreSQL", "MySQL", "SQLite", "MariaDB", "Oracle DB", "SQL Server",
  "MongoDB", "Cassandra", "CouchDB", "Firebase", "DynamoDB", "Neo4j", "Redis", "Elasticsearch",
  "BigQuery", "Snowflake", "Hadoop", "Apache Spark", "Airflow", "ETL", "Data Warehousing",

  // --- Cloud & Infrastructure ---
  "AWS", "Azure", "Google Cloud (GCP)", "IBM Cloud", "DigitalOcean", "Heroku",
  "Docker", "Kubernetes", "OpenShift", "Terraform", "Ansible", "CloudFormation", "Helm",
  "CI/CD", "Jenkins", "GitLab CI", "GitHub Actions", "Travis CI", "CircleCI",
  "DevOps", "SRE", "Monitoring", "Prometheus", "Grafana", "ELK Stack",

  // --- Version Control & Collaboration ---
  "Git", "GitHub", "GitLab", "Bitbucket", "SVN",

  // --- Operating Systems & Platforms ---
  "Linux", "Unix", "Windows Server", "macOS", "Shell Scripting", "Command Line Tools",

  // --- AI / ML / Data Science ---
  "Machine Learning", "Deep Learning", "Artificial Intelligence", "Data Science",
  "Pandas", "NumPy", "Matplotlib", "Seaborn", "Scikit-learn", "TensorFlow", "PyTorch",
  "LangChain", "LangGraph", "RAG", "NLP", "LLMs", "Hugging Face", "Transformers",
  "Computer Vision", "OpenCV", "YOLO", "Generative AI", "Prompt Engineering",
  "Statistics", "Data Analysis", "Model Deployment", "MLOps",

  //  Blockchain / Web3 
  "Blockchain", "Ethereum", "Solidity", "Smart Contracts", "Web3.js", "Ethers.js",
  "DeFi", "NFT", "Metamask", "IPFS", "Truffle", "Hardhat", "Hyperledger", "Rust (Solana)",

  //  QA / Testing 
  "Software Testing", "Automation Testing", "Manual Testing", "Unit Testing",
  "Integration Testing", "End-to-End Testing", "Regression Testing",
  "TestNG", "JUnit", "Selenium", "Cypress", "Playwright", "Mocha", "Chai", "Jest", "Postman", "API Testing", "Load Testing", "Performance Testing",

  // --- Cybersecurity ---
  "Cybersecurity", "Network Security", "Penetration Testing", "Ethical Hacking",
  "OWASP", "Firewalls", "Encryption", "SSL/TLS", "Identity and Access Management (IAM)", "Vulnerability Assessment",

  // --- Tools & Productivity ---
  "VS Code", "IntelliJ IDEA", "PyCharm", "Postman", "Figma", "Notion", "Slack", "Trello", "Asana",
  "Excel", "Word", "PowerPoint", "Microsoft Office", "Google Sheets", "Google Workspace",

  // --- Software Engineering Concepts ---
  "Data Structures", "Algorithms", "Object-Oriented Programming (OOP)", "Design Patterns",
  "System Design", "Microservices", "APIs", "Software Architecture", "Clean Code",
  "Code Review", "Version Control", "Performance Optimization", "Scalability",

  // --- Project Management & Methodologies ---
  "Agile", "Scrum", "Kanban", "Waterfall", "Project Management", "JIRA", "Confluence",
  "Documentation", "SDLC", "STLC",

  // --- Emerging Tech & Others ---
  "Cloud Computing", "IoT", "Edge Computing", "AR/VR", "Quantum Computing", "Big Data", "Data Engineering", "RPA (Robotic Process Automation)", "Salesforce", "ServiceNow"
];

// --- INTERFACE ---
interface SkillSelectorProps {
  value?: string[];
  onChange: (skills: string[]) => void;
}

// --- SKILL SELECTOR COMPONENT ---
export default function SkillSelector({ value = [], onChange }: SkillSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const filteredSkills = useMemo(() => {
    if (!searchTerm) return [];
    return SKILL_LIST.filter(skill =>
      skill.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !value.includes(skill)
    ).slice(0, 5); // Show top 5 matches
  }, [searchTerm, value]);

  const addSkill = (skill: string) => {
    onChange([...value, skill]);
    setSearchTerm("");
    setDropdownOpen(false);
  };

  const removeSkill = (skillToRemove: string) => {
    onChange(value.filter(skill => skill !== skillToRemove));
  };

  return (
    <div className="relative">
      <label className="mb-2 block text-sm font-medium text-gray-700">Skills (Optional)</label>
      {/* Selected Skills Tags */}
      <div className="mb-2 flex min-h-[46px] flex-wrap gap-2 rounded-md border border-gray-300 p-2">
        {value.map(skill => (
          <span key={skill} className="flex items-center rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
            {skill}
            <button
              type="button"
              onClick={() => removeSkill(skill)}
              className="ml-1.5 rounded-full text-blue-600 hover:bg-blue-200"
            >
              <X size={14} />
            </button>
          </span>
        ))}
        {/* Search Input */}
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setDropdownOpen(true);
          }}
          onFocus={() => setDropdownOpen(true)}
          onBlur={() => setTimeout(() => setDropdownOpen(false), 150)} // Delay blur to allow click
          placeholder="Search for skills (e.g., Python)"
          className="flex-grow p-1 focus:outline-none"
        />
      </div>
      
      {/* Search Dropdown */}
      {dropdownOpen && filteredSkills.length > 0 && (
        <div className="absolute z-10 w-full rounded-md border border-gray-300 bg-white shadow-lg">
          {filteredSkills.map(skill => (
            <button
              type="button"
              key={skill}
              onMouseDown={(e) => { // Use onMouseDown to fire before blur
                e.preventDefault();
                addSkill(skill);
              }}
              className="flex w-full items-center justify-between px-4 py-2 text-left text-gray-700 hover:bg-gray-100"
            >
              {skill}
              <Check size={16} className="text-green-500" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}