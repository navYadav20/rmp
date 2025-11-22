import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../ui/card";
import { Inbox, FileUp, FileDown, Download, Eye, Edit } from "lucide-react";
import {
  Candidate,
  formatExperience,
  formatNoticePeriod,
  formatDate,
} from "../types";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";

interface Props {
  searchResults: Candidate[];
  isSearched: boolean;
  onEdit: (c: Candidate) => void;
  onView: (c: Candidate) => void;
  onDownload: (c: Candidate) => void;
  setIsImportDialogOpen: (v: boolean) => void;
  handleExport: () => Promise<void>;
  isExporting: boolean;
}

export const ResultsTable: React.FC<Props> = ({
  searchResults,
  isSearched,
  onEdit,
  onView,
  onDownload,
  setIsImportDialogOpen,
  handleExport,
  isExporting,
}) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between w-full">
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
              <FileUp className="w-4 h-4 mr-2" /> Import
            </Button>
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={isExporting}
            >
              <FileDown className="w-4 h-4 mr-2" /> Export
            </Button>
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
                      <TableRow key={candidate.id}>
                        <TableCell>
                          <div className="text-slate-900">{candidate.name}</div>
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
                            {candidate.keySkills.map((skill, idx) => (
                              <Badge key={idx} variant="secondary">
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
                          {parseInt(
                            candidate.currentCTC || "0"
                          ).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          {parseInt(
                            candidate.expectedCTC || "0"
                          ).toLocaleString()}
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
                          {formatDate(candidate.cvUploadDate)}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onEdit(candidate)}
                              title="Edit Candidate"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onView(candidate)}
                              title="View CV"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onDownload(candidate)}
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
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
