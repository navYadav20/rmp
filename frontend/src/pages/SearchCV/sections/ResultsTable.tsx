import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../../components/ui/card";
import { Inbox, FileUp, FileDown, Loader2 } from "lucide-react";
import { Candidate } from "../types";
import { Button } from "../../../components/ui/button";
import { Checkbox } from "../../../components/ui/checkbox";
import { TableRowItem } from "./TableRowItem";

interface Props {
  searchResults: Candidate[];
  isSearched: boolean;
  onEdit: (c: Candidate) => void;
  onView: (c: Candidate) => void;
  onDownload: (c: Candidate) => void;
  setIsImportDialogOpen: (v: boolean) => void;
  handleExportAll: () => Promise<void>;
  handleExportSelected: () => void;
  // selection props
  selectedCandidates: Map<string, Candidate>;
  toggleSelection: (c: Candidate) => void;
  toggleSelectAll: (currentData: Candidate[]) => void;

  isExporting: boolean;
  isAdmin: boolean;
  totalCount: number;
}

export const ResultsTable: React.FC<Props> = ({
  searchResults,
  isSearched,
  onEdit,
  onView,
  onDownload,
  setIsImportDialogOpen,
  handleExportAll,
  handleExportSelected,
  selectedCandidates,
  toggleSelection,
  toggleSelectAll,
  isExporting,
  isAdmin,
  totalCount,
}) => {
  const isAllSelected =
    searchResults.length > 0 &&
    searchResults.every((c) => selectedCandidates.has(c.id));

  const selectedCount = selectedCandidates.size;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between w-full">
          <div>
            <CardTitle>
              Search Results ({totalCount}{" "}
              {totalCount === 1 ? "candidate" : "candidates"})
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
              <FileUp className="w-4 h-4 mr-2" /> Import
            </Button>
            {isAdmin && (
              <>
                {/* export all */}
                <Button
                  variant="outline"
                  onClick={handleExportAll}
                  disabled={isExporting || totalCount === 0}
                >
                  <FileDown className="w-4 h-4 mr-2" />
                  Export All
                </Button>

                {/* export selected */}
                <Button
                  variant="outline"
                  onClick={handleExportSelected}
                  disabled={selectedCount === 0 || isExporting}
                >
                  {isExporting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <FileDown className="w-4 h-4 mr-2" />
                  )}
                  {selectedCount > 0 ? `Export (${selectedCount})` : "Export"}
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          <div className="min-h-[200px] max-h-[55vh] overflow-y-auto">
            {!isSearched ? (
              <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
                <div className="bg-muted p-4 rounded-full mb-4">
                  <Inbox className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-lg font-medium">No results to display</p>
                <p className="text-sm">
                  Apply filters above and click search to find candidates.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">
                      <Checkbox
                        checked={isAllSelected}
                        onCheckedChange={() => toggleSelectAll(searchResults)}
                        aria-label="Select all on page"
                      />
                    </TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Key Skills</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Experience</TableHead>
                    {/* <TableHead>Notice Period</TableHead> */}
                    {/* <TableHead>Current CTC</TableHead>
                    <TableHead>Expected CTC</TableHead> */}
                    <TableHead>Contract Role</TableHead>
                    <TableHead>CV Update Date</TableHead>
                    <TableHead
                      style={{ position: "sticky", right: "-1px", zIndex: 50 }}
                      className="w-[20%] bg-white"
                    >
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {searchResults.length === 0 ? (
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
                      <TableRowItem
                        key={candidate.id}
                        candidate={candidate}
                        isSelected={selectedCandidates.has(candidate.id)}
                        toggleSelection={toggleSelection}
                        onEdit={onEdit}
                        onView={onView}
                        onDownload={onDownload}
                      />
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
