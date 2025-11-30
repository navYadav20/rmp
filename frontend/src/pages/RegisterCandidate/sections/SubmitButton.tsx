import React from "react";
import { Button } from "../../../components/ui/button";
import { FileText, Loader2 } from "lucide-react";

interface Props {
  isSubmitting: boolean;
}

export const SubmitButton: React.FC<Props> = ({ isSubmitting }) => {
  return (
    <div className="pt-6">
      <Button
        type="submit"
        className="w-full"
        size="lg"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <FileText className="w-4 h-4 mr-2" />
        )}
        {isSubmitting ? "Submitting..." : "Submit Application"}
      </Button>
    </div>
  );
};
