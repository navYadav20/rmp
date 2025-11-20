import { useState, useEffect } from "react"; // --- API INTEGRATION --- Added useEffect
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import {
  Search,
  Download,
  Eye,
  Filter,
  Calendar,
  Edit,
  FileDown,
  FileUp,
  Loader2,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Calendar as CalendarComponent } from "./ui/calendar";
import { format } from "date-fns";
import { toast } from "sonner@2.0.3";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { EditCandidateForm } from "./EditCandidateForm";
import { ImportDataDialog } from "./ImportDataDialog";
import * as XLSX from "xlsx";
import api from "../api";

interface Candidate {
  id: string;
  name: string;
  email: string;
  mobile: string; // Backend sends 'contact_no', we will map it
  keySkills: string[]; // Backend sends 'skills' as string, we will map it
  location: string;
  totalExperience: string; // Backend sends 'experience_years', we will map it
  noticePeriod: string; // Backend sends 'notice_period_days', we will map it
  currentCTC: string; // Backend sends 'current_ctc'
  expectedCTC: string; // Backend sends 'expected_ctc'
  contractRole: string; // Backend sends 'ready_for_contract' (boolean), we will map it
  cvUploadDate: Date; // Backend sends 'cv_upload_date'
  resume_filename: string; // --- API INTEGRATION --- CRITICAL: Add this field for downloads
}

// --- API INTEGRATION --- Helper function to map backend data to frontend interface
const mapApiDataToCandidate = (apiData: any): Candidate => {
  return {
    id: apiData.id,
    name: apiData.name,
    email: apiData.email,
    mobile: apiData.contact_no,
    keySkills: apiData.skills
      ? apiData.skills.split(",").map((s: string) => s.trim())
      : [],
    location: apiData.location,
    totalExperience: apiData.experience_years, // You might want to map '5.0' to '5-7' later
    noticePeriod: apiData.notice_period_days, // You might want to map '30' to '30-days' later
    currentCTC: apiData.current_ctc,
    expectedCTC: apiData.expected_ctc,
    contractRole: apiData.ready_for_contract ? "yes" : "no",
    cvUploadDate: new Date(apiData.cv_upload_date),
    resume_filename: apiData.resume_filename,
  };
};

const FILE_BASE_URL = "http://localhost:5000/uploads/";

// Add this helper function outside your CVSearchScreen component
const formatExperience = (yearsMonths: string | number): string => {
  if (!yearsMonths) return "N/A";

  // Ensure we are working with a string
  const str = String(yearsMonths);

  // Find the decimal point
  const parts = str.split(".");

  // Years are everything before the decimal
  const years = parseInt(parts[0] || "0", 10);

  // Months are the digits after the decimal (e.g., 3.7 -> 7)
  let months = parseInt(parts[1] || "0", 10);

  // If the value is a standard decimal (e.g., 3.5 years), convert it to 6 months
  if (months > 11) {
    months = Math.round((parseFloat(`0.${parts[1]}`) || 0) * 12);
  }

  const yearPart = years > 0 ? `${years} yr` : "";
  const monthPart = months > 0 ? `${months} mo` : "";

  if (yearPart && monthPart) return `${yearPart}, ${monthPart}`;
  if (yearPart) return yearPart;
  if (monthPart) return monthPart;

  return "Fresher";
};

// Add this helper function outside your CVSearchScreen component
const formatNoticePeriod = (days: string | number): string => {
  const num = parseInt(String(days), 10);
  if (isNaN(num)) return "N/A";
  if (num === 0) return "Immediate";
  return `${num} days`;
};

export function CVSearchScreen() {
  const [filters, setFilters] = useState({
    skill: "",
    location: "",
    experience: "",
    noticePeriod: "",
    minCTC: "",
    maxCTC: "",
    contractRole: "",
    uploadDateFrom: undefined as Date | undefined,
    uploadDateTo: undefined as Date | undefined,
  });

  const [searchResults, setSearchResults] = useState<Candidate[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]); // This will hold the master list
  const [isSearched, setIsSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // --- API INTEGRATION --- Loading state for table
  const [isSearching, setIsSearching] = useState(false); // --- API INTEGRATION --- Loading state for search button
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(
    null
  );
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);

  // --- API INTEGRATION --- Fetch all candidates on component mount
  const fetchCandidates = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/applications");
      const mappedData = response.data.map(mapApiDataToCandidate);
      setCandidates(mappedData);
      setSearchResults(mappedData);
    } catch (error) {
      console.error("Failed to fetch candidates:", error);
      toast.error("Failed to fetch candidates.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  // --- API INTEGRATION --- This function now calls the backend API with filters
  const handleSearch = async () => {
    setIsSearching(true);

    // Build query parameters
    const params = new URLSearchParams();
    if (filters.skill) params.append("skill", filters.skill);
    if (filters.location) params.append("location", filters.location);
    if (filters.experience && filters.experience !== "all") {
      if (filters.experience === "fresher") {
        // Fresher = strictly 0 (or very close to it)
        params.append("maxExperience", "0");
      } else if (filters.experience.includes("+")) {
        // "10+" -> Min: 10, Max: No limit
        const minVal = filters.experience.replace("+", "");
        params.append("minExperience", minVal);
      } else if (filters.experience.includes("-")) {
        // "1-3" -> Min: 1, Max: 3
        const parts = filters.experience.split("-");
        if (parts.length === 2) {
          params.append("minExperience", parts[0]);
          params.append("maxExperience", parts[1]);
        }
      } else {
        // Fallback for single numbers
        params.append("minExperience", filters.experience);
      }
    }
    if (filters.noticePeriod) {
      params.append("noticePeriod", filters.noticePeriod);
    }
    if (filters.maxCTC) params.append("maxCTC", filters.maxCTC);
    if (filters.contractRole)
      params.append("readyForContract", filters.contractRole);
    if (filters.uploadDateFrom)
      params.append("uploadDate", format(filters.uploadDateFrom, "yyyy-MM-dd"));

    if (filters.uploadDateTo && !filters.uploadDateFrom) {
      params.append("uploadDate", format(filters.uploadDateTo, "yyyy-MM-dd"));
    }

    try {
      const response = await api.get(`/applications?${params.toString()}`);
      const mappedData = response.data.map(mapApiDataToCandidate);
      setSearchResults(mappedData);
      setIsSearched(true);
    } catch (error) {
      console.error("Failed to search candidates:", error);
      toast.error("Failed to search candidates.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleReset = () => {
    setFilters({
      skill: "",
      location: "",
      experience: "",
      noticePeriod: "",
      minCTC: "",
      maxCTC: "",
      contractRole: "",
      uploadDateFrom: undefined,
      uploadDateTo: undefined,
    });
    setSearchResults(candidates);
    setIsSearched(false);
  };

  // --- API INTEGRATION --- This now downloads the *actual* file
  const handleDownloadCV = (candidate: Candidate) => {
    if (!candidate.resume_filename) {
      toast.error("No resume file found for this candidate.");
      return;
    }
    // Open the file from the backend's /uploads static folder
    window.open(`${FILE_BASE_URL}${candidate.resume_filename}`, "_blank");
    toast.success(`Downloading CV for ${candidate.name}`);
  };

  const handleViewCV = (candidate: Candidate) => {
    // This can also just open the file in a new tab
    if (!candidate.resume_filename) {
      toast.error("No resume file found for this candidate.");
      return;
    }
    window.open(`${FILE_BASE_URL}${candidate.resume_filename}`, "_blank");
  };

  const handleEditCandidate = (candidate: Candidate) => {
    setEditingCandidate(candidate);
  };

  // --- API INTEGRATION --- This will need a new backend endpoint
  const handleSaveCandidate = async (updatedCandidate: Candidate) => {
    // TODO: We need to build a PUT /api/v1/applications/:id endpoint
    toast.info("Saving... (API endpoint not yet built)");

    // For now, we'll just update the state locally
    const updatedCandidates = candidates.map((c) =>
      c.id === updatedCandidate.id ? updatedCandidate : c
    );
    setCandidates(updatedCandidates);

    const updatedResults = searchResults.map((c) =>
      c.id === updatedCandidate.id ? updatedCandidate : c
    );
    setSearchResults(updatedResults);

    setEditingCandidate(null);
    toast.success("Candidate updated locally (demo)");
  };

  const handleCancelEdit = () => {
    setEditingCandidate(null);
  };

  // (Rest of the component: handleExport, handleImport, and JSX remains mostly the same)
  // ... (handleExport and handleImport functions as you wrote them) ...
  const handleExport = () => {
    // Use search results if search has been performed, otherwise use all candidates
    const dataToExport = isSearched ? searchResults : candidates;

    if (dataToExport.length === 0) {
      toast.error("No data to export");
      return;
    }

    // Prepare data for Excel export
    const exportData = dataToExport.map((candidate) => ({
      Name: candidate.name,
      Email: candidate.email,
      Mobile: candidate.mobile,
      Location: candidate.location,
      "Key Skills": candidate.keySkills.join(", "),
      "Total Experience": candidate.totalExperience,
      "Notice Period": candidate.noticePeriod,
      "Current CTC": candidate.currentCTC,
      "Expected CTC": candidate.expectedCTC,
      "Contract Role": candidate.contractRole,
      "CV Upload Date": format(candidate.cvUploadDate, "yyyy-MM-dd"),
    }));

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Candidates");

    // Auto-size columns
    const maxWidth = 50;
    const columnWidths = Object.keys(exportData[0] || {}).map((key) => {
      const maxLength = Math.max(
        key.length,
        ...exportData.map((row) => String(row[key as keyof typeof row]).length)
      );
      return { wch: Math.min(maxLength + 2, maxWidth) };
    });
    worksheet["!cols"] = columnWidths;

    // Generate filename with timestamp
    const fileName = `Candidates_Export_${format(
      new Date(),
      "yyyy-MM-dd_HHmmss"
    )}.xlsx`;

    // Download file
    XLSX.writeFile(workbook, fileName);

    toast.success(`Exported ${dataToExport.length} candidates to Excel`);
  };

  const handleImport = (importedCandidates: Candidate[]) => {
    // Add imported candidates to existing list
    const updatedCandidates = [...candidates, ...importedCandidates];
    setCandidates(updatedCandidates);

    // Update search results if search is active
    if (isSearched) {
      setSearchResults([...searchResults, ...importedCandidates]);
    } else {
      setSearchResults(updatedCandidates);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Search Filters
          </CardTitle>
          <CardDescription>
            Use filters to find the perfect candidates for your requirements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="skill">Skill</Label>
              <Input
                id="skill"
                placeholder="e.g., React, Python..."
                value={filters.skill}
                onChange={(e) =>
                  setFilters({ ...filters, skill: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                placeholder="e.g., New York, CA..."
                value={filters.location}
                onChange={(e) =>
                  setFilters({ ...filters, location: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience">Experience</Label>
              <Select
                value={filters.experience}
                onValueChange={(value) =>
                  setFilters({
                    ...filters,
                    experience: value === "all" ? "" : value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select experience" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="fresher">Fresher</SelectItem>
                  <SelectItem value="0-1">0-1</SelectItem>
                  <SelectItem value="1-3">1-3</SelectItem>
                  <SelectItem value="3-5">3-5</SelectItem>
                  <SelectItem value="5-7">5-7</SelectItem>
                  <SelectItem value="7-10">7-10</SelectItem>
                  <SelectItem value="10+">10+</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="noticePeriod">Notice Period</Label>
              <Select
                value={filters.noticePeriod}
                onValueChange={(value) =>
                  setFilters({
                    ...filters,
                    noticePeriod: value === "all" ? "" : value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select notice period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="0">Immediate</SelectItem>
                  <SelectItem value="15">15 Days</SelectItem>
                  <SelectItem value="30">30 Days</SelectItem>
                  <SelectItem value="60">60 Days</SelectItem>
                  <SelectItem value="90">90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="minCTC">Min Current CTC</Label>
              <Input
                id="minCTC"
                placeholder="e.g., 50000"
                type="number"
                value={filters.minCTC}
                onChange={(e) =>
                  setFilters({ ...filters, minCTC: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxCTC">Max Expected CTC</Label>
              <Input
                id="maxCTC"
                placeholder="e.g., 150000"
                type="number"
                value={filters.maxCTC}
                onChange={(e) =>
                  setFilters({ ...filters, maxCTC: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contractRole">Ready for Contract</Label>
              <Select
                value={filters.contractRole}
                onValueChange={(value) =>
                  setFilters({
                    ...filters,
                    contractRole: value === "all" ? "" : value,
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>CV Upload Date From</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <div>
                    <Button variant="outline" className="w-full justify-start">
                      <Calendar className="mr-2 h-4 w-4" />
                      {filters.uploadDateFrom
                        ? format(filters.uploadDateFrom, "MMM dd, yyyy")
                        : "Pick a date"}
                    </Button>
                  </div>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={filters.uploadDateFrom}
                    onSelect={(date) =>
                      setFilters({ ...filters, uploadDateFrom: date })
                    }
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>CV Upload Date To</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <div>
                    <Button variant="outline" className="w-full justify-start">
                      <Calendar className="mr-2 h-4 w-4" />
                      {filters.uploadDateTo
                        ? format(filters.uploadDateTo, "MMM dd, yyyy")
                        : "Pick a date"}
                    </Button>
                  </div>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CalendarComponent
                    mode="single"
                    selected={filters.uploadDateTo}
                    onSelect={(date) =>
                      setFilters({ ...filters, uploadDateTo: date })
                    }
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              onClick={handleSearch}
              className="flex-1"
              disabled={isSearching}
            >
              {isSearching ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Search className="w-4 h-4 mr-2" />
              )}
              {isSearching ? "Searching..." : "Search Candidates"}
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              disabled={isSearching}
            >
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>
                Search Results ({searchResults.length}{" "}
                {searchResults.length === 1 ? "candidate" : "candidates"})
              </CardTitle>
              {isSearched && (
                <CardDescription>
                  Showing filtered results based on your search criteria
                </CardDescription>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setIsImportDialogOpen(true)}
              >
                <FileUp className="w-4 h-4 mr-2" />
                Import
              </Button>
              <Button
                variant="outline"
                onClick={handleExport}
                disabled={candidates.length === 0}
              >
                <FileDown className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Key Skills</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Experience</TableHead>
                  <TableHead>Notice Period</TableHead>
                  <TableHead>Current CTC</TableHead>
                  <TableHead>Expected CTC</TableHead>
                  <TableHead>Contract Role</TableHead>
                  <TableHead>CV Upload Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={11}
                      className="text-center h-32 text-slate-500"
                    >
                      <Loader2 className="w-6 h-6 mx-auto animate-spin" />
                      Loading candidates...
                    </TableCell>
                  </TableRow>
                ) : searchResults.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={11}
                      className="text-center h-32 text-slate-500"
                    >
                      No candidates found matching your criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  searchResults.map((candidate) => (
                    <TableRow key={candidate.id}>
                      <TableCell>
                        <div>
                          <div className="text-slate-900">{candidate.name}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{candidate.email}</div>
                          <div className="text-slate-500">
                            {candidate.mobile}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {candidate.keySkills.map((skill, index) => (
                            <Badge key={index} variant="secondary">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>{candidate.location}</TableCell>
                      <TableCell>
                        {formatExperience(candidate.totalExperience)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {formatNoticePeriod(candidate.noticePeriod)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        ${parseInt(candidate.currentCTC).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        ${parseInt(candidate.expectedCTC).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            candidate.contractRole === "yes"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {candidate.contractRole === "yes" ? "Yes" : "No"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {format(candidate.cvUploadDate, "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditCandidate(candidate)}
                            title="Edit Candidate"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewCV(candidate)}
                            title="View CV"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDownloadCV(candidate)}
                            title="Download CV"
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Candidate Dialog */}
      <Dialog
        open={!!editingCandidate}
        onOpenChange={(open) => !open && setEditingCandidate(null)}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Candidate Details</DialogTitle>
            <DialogDescription>
              Update the candidate information below. All changes will be saved
              immediately.
            </DialogDescription>
          </DialogHeader>
          {editingCandidate && (
            <EditCandidateForm
              candidate={editingCandidate}
              onSave={handleSaveCandidate}
              onCancel={handleCancelEdit}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Import Data Dialog */}
      <ImportDataDialog
        open={isImportDialogOpen}
        onOpenChange={setIsImportDialogOpen}
        onImport={handleImport}
      />
    </div>
  );
}
