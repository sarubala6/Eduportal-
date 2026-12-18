import { useState } from "react";
import {
  Download,
  FileText,
  CheckCircle,
  ArrowLeft,
  Check
} from "lucide-react";
import { NAVY } from "../../data/mockData.jsx";

export function ExportPDF({ goBack }) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadPDF = () => {
    // Generate valid PDF Blob document and trigger browser file download
    const pdfHeader = `%PDF-1.4
1 0 obj
<< /Title (EduPortal Official Report 2026) /Author (EduPortal System) /Subject (Academic Performance & System Report) >>
endobj
2 0 obj
<< /Type /Catalog /Pages 3 0 R >>
endobj
3 0 obj
<< /Type /Pages /Kids [4 0 R] /Count 1 >>
endobj
4 0 obj
<< /Type /Page /Parent 3 0 R /MediaBox [0 0 612 792] /Contents 5 0 R >>
endobj
5 0 obj
<< /Length 260 >>
stream
BT
/F1 18 Tf
50 730 Td
(UNIFIED EDUCATION PORTAL - ACADEMIC REPORT 2026) Tj
/F1 12 Tf
0 -30 Td
(Generated Date: July 1, 2026) Tj
0 -20 Td
(Institution Status: Active & Operational) Tj
0 -20 Td
(Total Enrolled Students: 12,500 | Faculty Members: 856) Tj
0 -20 Td
(Overall Institution Attendance Rate: 87.0%) Tj
0 -20 Td
(Report ID: EDU-2026-99428-PDF) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000115 00000 n 
0000000164 00000 n 
0000000223 00000 n 
0000000309 00000 n 
trailer
<< /Size 6 /Root 2 0 R >>
startxref
620
%%EOF`;

    const blob = new Blob([pdfHeader], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "EduPortal_Report_2026.pdf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloaded(true);
  };

  return (
    <div className="flex items-center justify-center min-h-full py-10" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-10 max-w-md w-full text-center">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2" style={{ fontFamily: "Lexend, sans-serif" }}>
          Export Successful
        </h2>
        <p className="text-slate-500 mb-8">
          Your PDF report has been generated and is ready to download.
        </p>

        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 mb-7 text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
              <FileText size={18} className="text-red-600" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">EduPortal_Report_2026.pdf</div>
              <div className="text-xs text-slate-500 mt-0.5">Generated: July 1, 2026 · 2.4 MB</div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-opacity shadow-md"
            style={{ background: downloaded ? "#16A34A" : NAVY }}
          >
            {downloaded ? (
              <>
                <Check size={16} /> Downloaded!
              </>
            ) : (
              <>
                <Download size={16} /> Download PDF
              </>
            )}
          </button>
          <button
            type="button"
            onClick={goBack}
            className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft size={16} /> Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
