import { Breadcrumb } from "./Breadcrumb.jsx";

export function PageHdr({ title, breadcrumb, navigate, action }) {
  return <div className="flex items-start justify-between mb-6">
      <div>
        <Breadcrumb items={breadcrumb} navigate={navigate} />
        <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: "Lexend, sans-serif" }}>{title}</h1>
      </div>
      {action}
    </div>;
}
