import React from "react";
import { Button } from "../../../components/ui/button";
import { Badge } from "../../../components/ui/badge";
import { Checkbox } from "../../../components/ui/checkbox";
import { Edit, Eye, Download } from "lucide-react";
import { TableCell, TableRow } from "../../../components/ui/table";
import {
  Candidate,
  formatExperience,
  formatNoticePeriod,
  formatDate,
} from "../types";

interface Props {
  candidate: Candidate;
  isSelected: boolean;
  toggleSelection: (candidate: Candidate) => void;
  onEdit: (c: Candidate) => void;
  onView: (c: Candidate) => void;
  onDownload: (c: Candidate) => void;
}

export const TableRowItem: React.FC<Props> = ({
  candidate,
  isSelected,
  toggleSelection,
  onEdit,
  onView,
  onDownload,
}) => {
  return (
    <TableRow className={isSelected ? "bg-slate-50" : ""}>
      {/* checkbox column */}
      <TableCell className="w-[50px]">
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => toggleSelection(candidate)}
          aria-label="Select row"
        />
      </TableCell>

      <TableCell>
        <div className="font-medium text-slate-900">{candidate.name}</div>
      </TableCell>
      <TableCell>
        <div className="text-sm">
          <div>{candidate.email}</div>
          <div className="text-slate-500">{candidate.mobile}</div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex flex-wrap gap-1 max-w-[200px] max-h-[32px] overflow-hidden">
          {candidate.keySkills.slice(0, 3).map((skill, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="text-[10px] px-1 py-0 max-w-[120px] truncate whitespace-nowrap"
              title={skill}
            >
              {skill}
            </Badge>
          ))}
          {candidate.keySkills.length > 3 && (
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              +{candidate.keySkills.length - 3}
            </span>
          )}
        </div>
      </TableCell>
      <TableCell>{candidate.location}</TableCell>
      <TableCell>
        {formatExperience(candidate.totalExperience, candidate.cvUploadDate)}
      </TableCell>
      {/* <TableCell>
        <Badge variant="outline">
          {formatNoticePeriod(candidate.noticePeriod)}
        </Badge>
      </TableCell> */}
      {/* <TableCell>
        {parseInt(candidate.currentCTC || "0").toLocaleString()}
      </TableCell>
      <TableCell>
        {parseInt(candidate.expectedCTC || "0").toLocaleString()}
      </TableCell> */}
      <TableCell>
        <Badge
          variant={candidate.contractRole === "yes" ? "default" : "secondary"}
        >
          {candidate.contractRole === "yes" ? "Yes" : "No"}
        </Badge>
      </TableCell>
      <TableCell>
        {formatDate(candidate.cvUploadDate)}
        {/* <span>{new Date(candidate.cvUploadDate).toLocaleString("en-GB")}</span> */}
      </TableCell>
      <TableCell
        style={{ position: "sticky", right: "-1px", zIndex: 40 }}
        className="w-[20%] bg-white"
      >
        <div className="flex gap-2 ">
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
  );
};
