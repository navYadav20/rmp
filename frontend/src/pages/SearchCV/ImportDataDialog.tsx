import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { Label } from "../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import {
  Upload,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  FileSpreadsheet,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import api from "../../api";
import { Candidate as DomainCandidate } from "./types";

interface ImportCandidate {
  id: string;
  name: string;
  email: string;
  mobile: string;
  dob: string;
  keySkills: string[];
  location: string;
  totalExperience: string;
  noticePeriod: string;
  currentCTC: string;
  expectedCTC: string;
  contractRole: string;
  cvUploadDate: Date;
}

interface ImportDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (candidates: DomainCandidate[]) => void;
}

interface ColumnMapping {
  [key: string]: string;
}

export function ImportDataDialog({
  open,
  onOpenChange,
  onImport,
}: ImportDataDialogProps) {
  const [isImporting, setIsImporting] = useState(false);
  const [step, setStep] = useState(1);
  const [excelData, setExcelData] = useState<any[]>([]);
  const [excelColumns, setExcelColumns] = useState<string[]>([]);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>({});
  const [mappedPreviewData, setMappedPreviewData] = useState<
    Partial<ImportCandidate>[]
  >([]);
  const [fileName, setFileName] = useState("");

  // Database fields that need to be mapped
  const dbFields = [
    { key: "name", label: "Full Name", required: true },
    { key: "email", label: "Email Address", required: true },
    { key: "mobile", label: "Mobile Number", required: true },
    { key: "location", label: "Location", required: true },
    { key: "dob", label: "Date of Birth", required: true },
    { key: "keySkills", label: "Key Skills", required: true },
    { key: "totalExperience", label: "Total Experience", required: true },
    { key: "noticePeriod", label: "Notice Period", required: true },
    { key: "currentCTC", label: "Current CTC", required: true },
    { key: "expectedCTC", label: "Expected CTC", required: true },
    { key: "contractRole", label: "Contract Role", required: true },
  ];

const formatExcelDate = (value: any): string => {
  if (!value) return "";

  let dateObj: Date | null = null;

  // case 1: Excel Serial Number (e.g., 44562)
  if (typeof value === "number") {
    dateObj = new Date(Math.round((value - 25569) * 86400 * 1000));
  } 
  // case 2: String Date
  else if (typeof value === "string") {
    // check if format is DD-MM-YYYY or DD/MM/YYYY
    const ddmmyyyyRegex = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/;
    const match = value.match(ddmmyyyyRegex);

    if (match) {
      const day = parseInt(match[1], 10);
      const month = parseInt(match[2], 10) - 1; 
      const year = parseInt(match[3], 10);
      dateObj = new Date(year, month, day);
    } else {
      dateObj = new Date(value);
    }
  }

  if (dateObj && !isNaN(dateObj.getTime())) {
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
    const dd = String(dateObj.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  return ""; 
};

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          toast.error("Excel file is empty");
          return;
        }

        // Get column names from the first row
        const columns = Object.keys(jsonData[0] as object);

        setExcelData(jsonData);
        setExcelColumns(columns);

        // Auto-map columns with similar names
        const autoMapping: ColumnMapping = {};
        dbFields.forEach((dbField) => {
          const matchingColumn = columns.find(
            (col) =>
              col.toLowerCase().replace(/\s+/g, "") ===
              dbField.key.toLowerCase()
          );
          if (matchingColumn) {
            autoMapping[dbField.key] = matchingColumn;
          }
        });
        setColumnMapping(autoMapping);

        setStep(2);
        toast.success("File uploaded successfully!");
      } catch (error) {
        toast.error("Failed to read Excel file");
        console.error(error);
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleMappingChange = (dbField: string, excelColumn: string) => {
    if (excelColumn === "unmapped") {
      // Remove the mapping if "unmapped" is selected
      const newMapping = { ...columnMapping };
      delete newMapping[dbField];
      setColumnMapping(newMapping);
    } else {
      setColumnMapping((prev) => ({
        ...prev,
        [dbField]: excelColumn,
      }));
    }
  };

  const handlePreview = () => {
    // Check if all required fields are mapped
    const unmappedRequired = dbFields.filter(
      (field) => field.required && !columnMapping[field.key]
    );

    if (unmappedRequired.length > 0) {
      toast.error(
        `Please map required fields: ${unmappedRequired
          .map((f) => f.label)
          .join(", ")}`
      );
      return;
    }

    // Map Excel data to database format
    const mapped = excelData.map((row) => {
      const mappedRow: Partial<ImportCandidate> = {};

      Object.entries(columnMapping).forEach(([dbKey, excelCol]) => {
        const value = row[excelCol];

        if (dbKey === "keySkills") {
          // Handle skills as array - split by comma or semicolon
          mappedRow.keySkills = value
            ? value
                .toString()
                .split(/[,;]/)
                .map((s: string) => s.trim())
            : [];
        } else if (dbKey === "contractRole") {
          // Normalize contract role to yes/no
          const normalized = value?.toString().toLowerCase();
          mappedRow.contractRole =
            normalized === "yes" || normalized === "true" || normalized === "1"
              ? "yes"
              : "no";
        } else if (dbKey === "dob") {
          mappedRow.dob = formatExcelDate(value);
        }else {
          mappedRow[dbKey as keyof ImportCandidate] = value?.toString() || "";
        }
      });

      return mappedRow;
    });

    setMappedPreviewData(mapped);
    setStep(3);
  };

  const handleImport = async () => {
    setIsImporting(true);
    // Convert mapped data to full Candidate objects
    const candidatesForBackend = mappedPreviewData.map((data) => ({
      name: data.name || "",
      email: data.email || "",
      mobile: data.mobile || "",
      dob: data.dob || "",
      keySkills: data.keySkills || [],
      location: data.location || "",
      totalExperience: data.totalExperience || "",
      noticePeriod: data.noticePeriod || "",
      currentCTC: data.currentCTC || "",
      expectedCTC: data.expectedCTC || "",
      contractRole: data.contractRole || "no",
      cvUploadDate: new Date(),
    }));

    try {
      const response = await api.post("applications/bulk-import", {
        candidates: candidatesForBackend,
      });
      toast.success(response.data.message || "Import successful!");
      onImport([]);
      handleClose();
    } catch (error: any) {
      console.error("Import failed", error);
      toast.error(
        error.response?.data?.message || "Failed to import candidates"
      );
    } finally {
      setIsImporting(false);
    }
    // toast.success(`Successfully imported ${candidates.length} candidates!`);
  };

  const handleClose = () => {
    setStep(1);
    setExcelData([]);
    setExcelColumns([]);
    setColumnMapping({});
    setMappedPreviewData([]);
    setFileName("");
    onOpenChange(false);
  };

  const handleDownloadTemplate = () => {
    // Create sample data for the template
    const templateData = [
      {
        Name: "John Doe",
        "Email Address": "john.23@gmail.com",
        "Mobile Number": "+917726XXXXXX",
        Location: "New delhi",
        "Date of Birth": "16-03-2000",
        "Key Skills": "React, TypeScript, Node.js",
        "Total Experience": "Fresher",
        "Notice Period": "30 days",
        "Current CTC": "120000",
        "Expected CTC": "150000",
        "Contract Role": "yes",
      },
      {
        Name: "Jane Smith",
        "Email Address": "jane.smith@email.com",
        "Mobile Number": "1 555-0102",
        Location: "Bengaluru",
        "Date of Birth": "22-11-2002", // DD-MM-YYYY
        "Key Skills": "Python, Django, PostgreSQL",
        "Total Experience": "13 yr, 11 mo",
        "Notice Period": "Immediate",
        "Current CTC": "90000",
        "Expected CTC": "110000",
        "Contract Role": "no",
      },
    ];

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template");

    // Auto-size columns
    const columnWidths = Object.keys(templateData[0]).map((key) => ({
      wch: Math.max(key.length, 20),
    }));
    worksheet["!cols"] = columnWidths;

    // Download file
    XLSX.writeFile(workbook, "Candidate_Import_Template.xlsx");
    toast.success("Template downloaded successfully!");
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto overflow-x-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            Import Candidates from Excel
          </DialogTitle>
          <DialogDescription>
            Step {step} of 3:{" "}
            {step === 1
              ? "Upload File"
              : step === 2
              ? "Map Columns"
              : "Preview & Import"}
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: File Upload */}
        {step === 1 && (
          <div className="space-y-6 py-6">
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-12 text-center hover:border-slate-400 transition-colors">
              <Upload className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <h3 className="text-slate-900 mb-2">Upload Excel File</h3>
              <p className="text-slate-600 mb-4">
                Select an Excel file (.xlsx, .xls) containing candidate data
              </p>
              <Button
                onClick={() => document.getElementById("excel-upload")?.click()}
                variant="outline"
              >
                Choose File
              </Button>
              <input
                id="excel-upload"
                type="file"
                accept=".xlsx,.xls"
                className="hidden"
                onChange={handleFileUpload}
              />
              {fileName && (
                <p className="text-sm text-slate-600 mt-4">
                  Selected: <span className="font-medium">{fileName}</span>
                </p>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="text-sm text-blue-900">
                  Excel Format Requirements:
                </h4>
                <Button
                  variant="link"
                  size="sm"
                  onClick={handleDownloadTemplate}
                  className="text-blue-700 h-auto p-0"
                >
                  <Download className="w-3 h-3 mr-1" />
                  Download Template
                </Button>
              </div>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>First row should contain column headers</li>
                <li>
                  Required columns: Name, Email, Mobile, Location, Key Skills,
                  Experience, Notice Period, Current CTC, Expected CTC, Contract
                  Role
                </li>
                <li>Skills should be comma or semicolon separated</li>
                <li>Contract Role should be "yes" or "no"</li>
              </ul>
            </div>
          </div>
        )}

        {/* Step 2: Column Mapping */}
        {step === 2 && (
          <div className="space-y-6 py-6">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-sm text-slate-700">
                Map your Excel columns to database fields. Required fields are
                marked with{" "}
                <Badge variant="destructive" className="ml-1 text-xs">
                  Required
                </Badge>
              </p>
            </div>

            <div className="space-y-3">
              {dbFields.map((dbField) => (
                <div
                  key={dbField.key}
                  className="grid grid-cols-3 gap-4 items-center p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <Label className="text-sm">{dbField.label}</Label>
                    {dbField.required && (
                      <Badge variant="destructive" className="text-xs">
                        Required
                      </Badge>
                    )}
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 mx-auto" />
                  <Select
                    value={columnMapping[dbField.key] || "unmapped"}
                    onValueChange={(value: string) =>
                      handleMappingChange(dbField.key, value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Excel column" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unmapped">-- Not Mapped --</SelectItem>
                      {excelColumns.map((col) => (
                        <SelectItem key={col} value={col}>
                          {col}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-6 border-t">
              <Button onClick={handleBack} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button onClick={handlePreview} className="flex-1">
                Preview Data
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Preview Data */}
        {step === 3 && (
          <div className="space-y-6 py-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p className="text-sm text-green-900">
                  Preview of {mappedPreviewData.length} candidates ready to
                  import
                </p>
              </div>
            </div>

            <div className="border rounded-lg overflow-hidden max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>DOB</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Skills</TableHead>
                    <TableHead>Experience</TableHead>
                    <TableHead>Notice Period</TableHead>
                    <TableHead>Current CTC</TableHead>
                    <TableHead>Expected CTC</TableHead>
                    <TableHead>Contract</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mappedPreviewData.slice(0, 10).map((candidate, index) => (
                    <TableRow key={index}>
                      <TableCell>{candidate.name}</TableCell>
                      <TableCell>{candidate.mobile}</TableCell>
                      <TableCell>{candidate.email}</TableCell>
                      <TableCell>{candidate.dob}</TableCell>
                      <TableCell>{candidate.location}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {candidate.keySkills?.slice(0, 2).map((skill, i) => (
                            <Badge
                              key={i}
                              variant="secondary"
                              className="text-xs"
                            >
                              {skill}
                            </Badge>
                          ))}
                          {(candidate.keySkills?.length || 0) > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{(candidate.keySkills?.length || 0) - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{candidate.totalExperience}</TableCell>
                      <TableCell>{candidate.noticePeriod}</TableCell>
                      <TableCell>{candidate.currentCTC}</TableCell>
                      <TableCell>{candidate.expectedCTC}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            candidate.contractRole === "yes"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {candidate.contractRole}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {mappedPreviewData.length > 10 && (
              <p className="text-sm text-slate-600 text-center">
                Showing first 10 of {mappedPreviewData.length} candidates
              </p>
            )}

            <div className="flex gap-3 pt-6 border-t">
              <Button onClick={handleBack} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Mapping
              </Button>
              <Button
                onClick={handleImport}
                className="max-w-xs w-full"
                disabled={isImporting}
              >
                {isImporting ? (
                  "Importing..."
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Import {mappedPreviewData.length} Candidates
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
