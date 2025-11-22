import React from "react";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Edit, Eye, Download } from "lucide-react";
import {
  Candidate,
  formatExperience,
  formatNoticePeriod,
  formatDate,
  FILE_BASE_URL,
} from "../types";

interface Props {
  candidate: Candidate;
  onEdit: (c: Candidate) => void;
  onView: (c: Candidate) => void;
  onDownload: (c: Candidate) => void;
}

export const TableRowItem: React.FC<Props> = ({
  candidate,
  onEdit,
  onView,
  onDownload,
}) => {
  return (
    <tr key={candidate.id}>
      <td>
        <div className="text-slate-900">{candidate.name}</div>
      </td>
      <td>
        <div className="text-sm">
          <div>{candidate.email}</div>
          <div className="text-slate-500">{candidate.mobile}</div>
        </div>
      </td>
      <td>
        <div className="flex flex-wrap gap-1 max-w-xs">
          {candidate.keySkills.map((skill, index) => (
            <Badge key={index} variant="secondary">
              {skill}
            </Badge>
          ))}
        </div>
      </td>
      <td>{candidate.location}</td>
      <td>{formatExperience(candidate.totalExperience)}</td>
      <td>
        <Badge variant="outline">
          {formatNoticePeriod(candidate.noticePeriod)}
        </Badge>
      </td>
      <td>{parseInt(candidate.currentCTC || "0").toLocaleString()}</td>
      <td>{parseInt(candidate.expectedCTC || "0").toLocaleString()}</td>
      <td>
        <Badge
          variant={candidate.contractRole === "yes" ? "default" : "secondary"}
        >
          {candidate.contractRole === "yes" ? "Yes" : "No"}
        </Badge>
      </td>
      <td>{formatDate(candidate.cvUploadDate)}</td>
      <td>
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
      </td>
    </tr>
  );
};
