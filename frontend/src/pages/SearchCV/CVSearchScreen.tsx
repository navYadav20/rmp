// frontend/src/pages/SearchCV/CVSearchScreen.tsx
import React, { useState } from "react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import api from "../../api.ts";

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
import axios from "axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../../components/ui/dialog.tsx";
import { format } from "date-fns";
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
};

export function CVSearchScreen() {
  const { user } = useAuth();
  const isAdmin = user?.role?.toLowerCase() === "admin";
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [searchResults, setSearchResults] = useState<Candidate[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isSearched, setIsSearched] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(
    null
  );
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFileUrl, setPreviewFileUrl] = useState<string | null>(null);
  const [previewCandidateName, setPreviewCandidateName] = useState("");

  // PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const ITEMS_PER_PAGE = 15;

  // search function
  const handleSearch = async (page = 1) => {
    setIsSearching(true);
    const params = new URLSearchParams();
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
        format(filters.uploadDateFrom, "yyyy-MM-dd")
      );
    }
    if (filters.uploadDateTo) {
      params.append("uploadDateTo", format(filters.uploadDateTo, "yyyy-MM-dd"));
    }

    params.append("page", page.toString());
    params.append("limit", ITEMS_PER_PAGE.toString());
    try {
      console.log("Searching with params:", params.toString());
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

  const onSearchClick = () => handleSearch(1);

  const handleReset = () => {
    setFilters(initialFilters);
    setSearchResults(candidates);
    setIsSearched(false);
    setCurrentPage(1);
    setTotalPages(1);
  };

  // export logic
  const handleExport = async () => {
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
          format(filters.uploadDateFrom, "yyyy-MM-dd")
        );
      }
      if (filters.uploadDateTo) {
        params.append(
          "uploadDateTo",
          format(filters.uploadDateTo, "yyyy-MM-dd")
        );
      }

      // important: Request a huge limit to bypass pagination and get ALL matching rows
      params.append("limit", "10000");

      const response = await api.get(`/applications?${params.toString()}`);

      const rawData = response.data.data || [];
      const dataToExport = rawData.map(mapApiDataToCandidate);

      if (dataToExport.length === 0) {
        toast.error("No data to export");
        setIsExporting(false);
        return;
      }

      const exportData = dataToExport.map((candidate: Candidate) => ({
        Name: candidate.name,
        Email: candidate.email,
        Mobile: candidate.mobile,
        Location: candidate.location,
        "Key Skills": candidate.keySkills.join(", "),
        "Total Experience": formatExperience(candidate.totalExperience),
        "Notice Period": formatNoticePeriod(candidate.noticePeriod),
        "Current CTC": candidate.currentCTC,
        "Expected CTC": candidate.expectedCTC,
        "Contract Role": candidate.contractRole,
        "CV Upload Date": candidate.cvUploadDate.toISOString().slice(0, 10),
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Candidates");

      const maxWidth = 50;
      const columnWidths = Object.keys(exportData[0] || {}).map((key) => {
        const maxLength = Math.max(
          key.length,
          ...exportData.map((row: any) => String(row[key] || "").length)
        );
        return { wch: Math.min(maxLength + 2, maxWidth) };
      });
      worksheet["!cols"] = columnWidths;

      const fileName = `Candidates_Export_${new Date()
        .toISOString()
        .replace(/[:.]/g, "_")}.xlsx`;
      XLSX.writeFile(workbook, fileName);

      toast.success(`Exported ${dataToExport.length} candidates to Excel`);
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
        `/applications/${candidate.id}/resume?download=true`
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
      prev.map((c) => (c.id === updatedCandidate.id ? updatedCandidate : c))
    );
    setEditingCandidate(null);
    // toast.success("Candidate updated locally (demo)");
  };
  const handleCancelEdit = () => setEditingCandidate(null);

  const handleImport = (importedCandidates: Candidate[]) => {
    const updatedCandidates = [...candidates, ...importedCandidates];
    setCandidates(updatedCandidates);
    setSearchResults((prev) =>
      isSearched ? [...prev, ...importedCandidates] : updatedCandidates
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
        handleExport={handleExport}
        isExporting={isExporting}
        isAdmin={isAdmin}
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
