import React, { useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Loader2, FileText, Download, AlertCircle } from "lucide-react";
import { renderAsync } from "docx-preview";
// import DocViewer, { DocViewerRenderers } from "react-doc-viewer";
import axios from "axios";
import { toast } from "sonner";

interface CVPreviewModalProps {
  open: boolean;
  onClose: () => void;
  fileUrl: string | null;
  candidateName: string;
}

export const CVPreviewModal: React.FC<CVPreviewModalProps> = ({
  open,
  onClose,
  fileUrl,
  candidateName,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const docxContainerRef = useRef<HTMLDivElement>(null);

  const fileExtension = fileUrl?.split("?")[0].split(".").pop()?.toLowerCase();
  const isPdf = fileExtension === "pdf";
  const isDocx = fileExtension === "docx";
  const isDoc = fileExtension === "doc";

  useEffect(() => {
    if (open && fileUrl && isDocx) {
      loadDocx();
    }

    if (!open) {
      setError(null);
      setLoading(false);
    }
  }, [open, fileUrl]);

  const loadDocx = async () => {
    if (!fileUrl) return;

    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(fileUrl, { responseType: "blob" });

      if (docxContainerRef.current) {
        // Clean previous content
        docxContainerRef.current.innerHTML = "";

        await renderAsync(response.data, docxContainerRef.current, undefined, {
          className: "docx-viewer-wrapper",
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          breakPages: true,
          experimental: true,
          useBase64URL: true,
        });
      }
    } catch (err) {
      console.error("Failed to render DOCX:", err);
      setError(
        "Failed to load the document preview. The file might be corrupted or incompatible.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!fileUrl) return;
    const toastId = toast.loading("Downloading...");
    try {
      const response = await axios.get(fileUrl, { responseType: "blob" });
      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = blobUrl;
      const ext = fileExtension || "docx";
      link.setAttribute(
        "download",
        `${candidateName.replace(/\s+/g, "_")}_CV.${ext}`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
      toast.dismiss(toastId);
      toast.success("Download started");
    } catch (error) {
      toast.dismiss(toastId);
      // Fallback
      window.open(fileUrl, "_blank");
    }
  };
  // if (!fileUrl && open) return null;

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent
        className="max-w-5xl h-[85vh] min-h-[600px] flex flex-col p-0 gap-0"
        style={{ height: "85vh" }}
      >
        <DialogHeader className="px-6 py-4 border-b flex-shrink-0 flex flex-row items-center justify-between space-y-0 bg-slate-50/50 rounded-t-lg">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <FileText className="w-5 h-5 text-primary" />
            CV Preview:{" "}
            <span className="font-normal text-slate-600">{candidateName}</span>
          </DialogTitle>
          <div className="flex items-center gap-2 pr-8">
            <Button
              title="Download"
              variant="outline"
              size="sm"
              className="gap-2 h-8"
              onClick={handleDownload}
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 flex flex-col overflow-hidden bg-slate-100 relative w-full">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-10 gap-3">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-slate-500 font-medium">Loading document...</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center">
              <div className="bg-red-50 p-4 rounded-full mb-4">
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                Preview Unavailable
              </h3>
              <p className="text-slate-500 mt-2 mb-6 max-w-md">{error}</p>
              <Button onClick={handleDownload}>Download to View</Button>
            </div>
          )}

          {/* PDF Viewer (Native Iframe) */}
          {isPdf && fileUrl && (
            <iframe
              src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`}
              className="w-full flex-1 border-none"
              title="PDF Preview"
            />
          )}

          {/* DOCX Viewer (docx-preview) */}
          {isDocx && (
            <div className="h-full overflow-y-auto p-4 md:p-8 bg-slate-200 w-full">
              <div
                ref={docxContainerRef}
                className="bg-white shadow-lg min-h-full w-full max-w-[800px] p-8 text-black mx-auto"
              />
            </div>
          )}

          {/* DOC Viewer (Legacy Word Files) - USING MICROSOFT WEB VIEWER*/}
          {isDoc && fileUrl && (
            <iframe
              src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
                fileUrl,
              )}`}
              className="w-full flex-1 border-none"
              title="DOC Preview"
            />
          )}

          {/* Fallback for unsupported types */}
          {!isPdf && !isDocx && !isDoc && !loading && !error && (
            <div className="flex flex-col items-center justify-center h-full">
              <p className="text-slate-500 mb-4">
                Preview not supported for this file type.
              </p>
              <Button onClick={handleDownload}>Download File To View</Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
