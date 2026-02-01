// frontend/src/pages/SearchCV/CVSearchScreen.tsx
import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import api from "../../api.ts";
import { useSearchParams } from "react-router-dom";
import {
  Filters,
  mapApiDataToCandidate,
  Candidate,
  FILE_BASE_URL,
  formatExperience,
  formatNoticePeriod,
} from "./types.ts";
import { FilterSection } from "./sections/FilterSection.tsx";
import { ResultsTable } from "./sections/ResultsTable.tsx";
import { EditCandidateForm } from "./EditCandidateForm.tsx";
import { ImportDataDialog } from "./ImportDataDialog.tsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../../components/ui/dialog.tsx";
import { format, set } from "date-fns";
import { CVPreviewModal } from "./sections/CVPreviewModal.tsx";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "../../components/ui/pagination";
import { useAuth } from "../../auth/AuthContext";

// initial filters
const initialFilters: Filters = {
  skill: "",
  location: "",
  experience: "",
  noticePeriod: "",
  minCTC: "",
  maxCTC: "",
  contractRole: "",
  uploadDateFrom: undefined,
  uploadDateTo: undefined,
  job_code: "",
  application_no: "",
};

export function CVSearchScreen() {
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === "admin";
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [searchResults, setSearchResults] = useState<Candidate[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isSearched, setIsSearched] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(
    null,
  );
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFileUrl, setPreviewFileUrl] = useState<string | null>(null);
  const [previewCandidateName, setPreviewCandidateName] = useState("");

  // selection state
  const [selectedCandidates, setSelectedCandidates] = useState<
    Map<string, Candidate>
  >(new Map());

  // PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const ITEMS_PER_PAGE = 15;

  // search function
  const handleSearch = async (page = 1, filtersOverride?: Filters) => {
    setIsSearching(true);
    const activeFilters = filtersOverride || filters;
    const params = new URLSearchParams();
    if (activeFilters.skill) params.append("skill", activeFilters.skill);
    if (activeFilters.location)
      params.append("location", activeFilters.location);
    if (activeFilters.experience && activeFilters.experience !== "all") {
      if (activeFilters.experience === "fresher") {
        params.append("maxExperience", "0");
      } else if (activeFilters.experience.includes("+")) {
        const minVal = activeFilters.experience.replace("+", "");
        params.append("minExperience", minVal);
      } else if (activeFilters.experience.includes("-")) {
        const parts = activeFilters.experience.split("-");
        if (parts.length === 2) {
          params.append("minExperience", parts[0]);
          params.append("maxExperience", parts[1]);
        }
      } else {
        params.append("minExperience", activeFilters.experience);
      }
    }

    if (activeFilters.noticePeriod)
      params.append("noticePeriod", activeFilters.noticePeriod);
    if (activeFilters.minCTC) params.append("minCTC", activeFilters.minCTC);
    if (activeFilters.maxCTC) params.append("maxCTC", activeFilters.maxCTC);
    if (activeFilters.contractRole)
      params.append("readyForContract", activeFilters.contractRole);
    if (activeFilters.application_no)
      params.append("application_no", activeFilters.application_no);
    if (activeFilters.job_code)
      params.append("job_code", activeFilters.job_code);

    if (activeFilters.uploadDateFrom) {
      params.append(
        "uploadDateFrom",
        format(activeFilters.uploadDateFrom, "yyyy-MM-dd"),
      );
    }
    if (activeFilters.uploadDateTo) {
      params.append(
        "uploadDateTo",
        format(activeFilters.uploadDateTo, "yyyy-MM-dd"),
      );
    }

    params.append("page", page.toString());
    params.append("limit", ITEMS_PER_PAGE.toString());
    try {
      const response = await api.get(`/applications?${params.toString()}`);
      const mappedData = response.data.data.map(mapApiDataToCandidate);
      setSearchResults(mappedData);
      setTotalPages(response.data.pagination.totalPages);
      setCurrentPage(response.data.pagination.page);
      setTotalRecords(response.data.pagination.total);

      setIsSearched(true);
    } catch (error) {
      console.error("Failed to search candidates:", error);
      toast.error("Failed to search candidates.");
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const jobCodeParam = searchParams.get("job_code");

    if (jobCodeParam) {
      // Create a new filter object with the Job Code
      const newFilters = { ...initialFilters, job_code: jobCodeParam };

      setFilters(newFilters);

      handleSearch(1, newFilters);
    }
  }, [searchParams]);

  const onSearchClick = () => handleSearch(1);

  const handleReset = () => {
    setFilters(initialFilters);
    setSearchResults([]);
    setIsSearched(false);
    setCurrentPage(1);
    setTotalPages(1);
    setTotalRecords(0);
    setSelectedCandidates(new Map());
  };

  // selection handlers
  const toggleSelection = (candidate: Candidate) => {
    setSelectedCandidates((prev) => {
      const newMap = new Map(prev);
      if (newMap.has(candidate.id)) {
        newMap.delete(candidate.id);
      } else {
        newMap.set(candidate.id, candidate);
      }
      return newMap;
    });
  };

  const toggleSelectAll = (currentData: Candidate[]) => {
    const allSelected = currentData.every((c) => selectedCandidates.has(c.id));

    setSelectedCandidates((prev) => {
      const newMap = new Map(prev);
      if (allSelected) {
        currentData.forEach((c) => newMap.delete(c.id));
      } else {
        currentData.forEach((c) => newMap.set(c.id, c));
      }
      return newMap;
    });
  };

  // Function to Generate Excel
  const generateExcel = (data: Candidate[]) => {
    const exportData = data.map((candidate: Candidate) => ({
      Name: candidate.name,
      Email: candidate.email,
      Mobile: candidate.mobile,
      Location: candidate.location,
      "Date of Birth": candidate.dob
        ? candidate.dob
            .toISOString()
            .split("T")[0]
            .split("-")
            .reverse()
            .join("-")
        : "",
      "Key Skills": candidate.keySkills.join(", "),
      "Total Experience": formatExperience(candidate.totalExperience),
      "Notice Period": formatNoticePeriod(candidate.noticePeriod),
      "Current CTC": candidate.currentCTC,
      "Expected CTC": candidate.expectedCTC,
      "Contract Role": candidate.contractRole,
      "CV Upload Date": candidate.cvUploadDate
        .toISOString()
        .split("T")[0]
        .split("-")
        .reverse()
        .join("-"),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Candidates");

    const maxWidth = 50;
    const columnWidths = Object.keys(exportData[0] || {}).map((key) => {
      const maxLength = Math.max(
        key.length,
        ...exportData.map((row: any) => String(row[key] || "").length),
      );
      return { wch: Math.min(maxLength + 2, maxWidth) };
    });
    worksheet["!cols"] = columnWidths;

    const fileName = `Candidates_Export_${new Date()
      .toISOString()
      .replace(/[:.]/g, "_")}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const handleExportSelected = () => {
    const dataToExport = Array.from(selectedCandidates.values());
    if (dataToExport.length === 0) {
      toast.error("No candidates selected");
      return;
    }

    generateExcel(dataToExport);
    toast.success(`Exported ${dataToExport.length} selected candidates`);
    setSelectedCandidates(new Map());
  };

  // export logic
  const handleExportAll = async () => {
    setIsExporting(true);
    try {
      const params = new URLSearchParams();

      // apply all current active filters
      if (filters.skill) params.append("skill", filters.skill);
      if (filters.location) params.append("location", filters.location);

      if (filters.experience && filters.experience !== "all") {
        if (filters.experience === "fresher") {
          params.append("maxExperience", "0");
        } else if (filters.experience.includes("+")) {
          const minVal = filters.experience.replace("+", "");
          params.append("minExperience", minVal);
        } else if (filters.experience.includes("-")) {
          const parts = filters.experience.split("-");
          if (parts.length === 2) {
            params.append("minExperience", parts[0]);
            params.append("maxExperience", parts[1]);
          }
        } else {
          params.append("minExperience", filters.experience);
        }
      }

      if (filters.noticePeriod)
        params.append("noticePeriod", filters.noticePeriod);
      if (filters.minCTC) params.append("minCTC", filters.minCTC);
      if (filters.maxCTC) params.append("maxCTC", filters.maxCTC);
      if (filters.contractRole)
        params.append("readyForContract", filters.contractRole);

      if (filters.uploadDateFrom) {
        params.append(
          "uploadDateFrom",
          format(filters.uploadDateFrom, "yyyy-MM-dd"),
        );
      }
      if (filters.uploadDateTo) {
        params.append(
          "uploadDateTo",
          format(filters.uploadDateTo, "yyyy-MM-dd"),
        );
      }

      // request huge limit
      params.append("limit", "50000");

      const response = await api.get(`/applications?${params.toString()}`);

      const rawData = response.data.data || [];
      const dataToExport = rawData.map(mapApiDataToCandidate);

      if (dataToExport.length === 0) {
        toast.error("No data to export");
        setIsExporting(false);
        return;
      }
      generateExcel(dataToExport);
      toast.success(`Exported ${dataToExport.length} candidates`);
    } catch (error) {
      console.error("Export failed", error);
      toast.error("Failed to export data");
    } finally {
      setIsExporting(false);
    }
  };

  // view/download/edit functions
  const handleDownloadCV = async (candidate: Candidate) => {
    if (!candidate.resume_filename) {
      toast.error("No resume file found for this candidate.");
      return;
    }

    const toastId = toast.loading("Starting download...");

    try {
      // request the "Download" version of the URL
      const response = await api.get(
        `/applications/${candidate.id}/resume?download=true`,
      );
      const signedUrl = response.data.url;

      toast.dismiss(toastId);

      // create a temporary link to trigger the download cleanly
      const link = document.createElement("a");
      link.href = signedUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Download started");
    } catch (error) {
      console.error("Download failed:", error);
      toast.dismiss(toastId);
      toast.error("Failed to get download link.");
    }
  };

  const handleViewCV = async (candidate: Candidate) => {
    if (!candidate.resume_filename) {
      toast.error("No resume file found.");
      return;
    }

    const toastId = toast.loading("Loading preview...");

    try {
      //  get  signed S3 URL
      const response = await api.get(`/applications/${candidate.id}/resume`);
      const signedUrl = response.data.url;

      toast.dismiss(toastId);

      //  pass the valid S3 URL to your preview modal
      // The modal (iframe) will load this URL directly
      setPreviewFileUrl(signedUrl);
      setPreviewCandidateName(candidate.name);
      setPreviewOpen(true);
    } catch (error) {
      console.error("View failed:", error);
      toast.dismiss(toastId);
      toast.error("Failed to load document preview.");
    }
  };

  const handleEditCandidate = (candidate: Candidate) =>
    setEditingCandidate(candidate);
  const handleSaveCandidate = async (updatedCandidate: Candidate) => {
    setSearchResults((prev) =>
      prev.map((c) => (c.id === updatedCandidate.id ? updatedCandidate : c)),
    );
    setEditingCandidate(null);
    // toast.success("Candidate updated locally (demo)");
  };
  const handleCancelEdit = () => setEditingCandidate(null);

  const handleImport = (importedCandidates: Candidate[]) => {
    const updatedCandidates = [...candidates, ...importedCandidates];
    setCandidates(updatedCandidates);
    setSearchResults((prev) =>
      isSearched ? [...prev, ...importedCandidates] : updatedCandidates,
    );
  };

  return (
    <div className="space-y-6">
      <FilterSection
        filters={filters}
        setFilters={setFilters}
        handleSearch={async () => onSearchClick()}
        handleReset={handleReset}
        isSearching={isSearching}
      />

      <ResultsTable
        searchResults={searchResults}
        isSearched={isSearched}
        onEdit={handleEditCandidate}
        onView={handleViewCV}
        onDownload={handleDownloadCV}
        setIsImportDialogOpen={setIsImportDialogOpen}
        handleExportAll={handleExportAll}
        handleExportSelected={handleExportSelected}
        selectedCandidates={selectedCandidates}
        toggleSelection={toggleSelection}
        toggleSelectAll={toggleSelectAll}
        isExporting={isExporting}
        isAdmin={isAdmin}
        totalCount={totalRecords}
      />

      {/* --- PAGINATION CONTROLS --- */}
      {isSearched && totalRecords > 0 && (
        <div className="flex justify-center py-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() =>
                    currentPage > 1 && handleSearch(currentPage - 1)
                  }
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>

              <PaginationItem>
                <span className="text-m text-muted-foreground px-4">
                  Page {currentPage} of {totalPages}
                </span>
              </PaginationItem>

              <PaginationItem>
                <PaginationNext
                  onClick={() =>
                    currentPage < totalPages && handleSearch(currentPage + 1)
                  }
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* edit dialog */}
      <Dialog
        open={!!editingCandidate}
        onOpenChange={(open: boolean) => !open && setEditingCandidate(null)}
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

      {/* import dialog */}
      <ImportDataDialog
        open={isImportDialogOpen}
        onOpenChange={setIsImportDialogOpen}
        onImport={handleImport}
      />

      <CVPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        fileUrl={previewFileUrl}
        candidateName={previewCandidateName}
      />
    </div>
  );
}
