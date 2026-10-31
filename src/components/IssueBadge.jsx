import { CircleAlert, TriangleAlert } from "lucide-react";

// Icon of the worst issue, list shows on hover
export default function IssueBadge({ issues, size = 20, className = "" }) {
  if (!issues.length) return null;
  const hasError = issues.some((issue) => issue.severity === "error");
  const Icon = hasError ? CircleAlert : TriangleAlert;

  return (
    <span className={`group relative inline-flex ${className}`}>
      <span className="inline-flex p-0.5 bg-white border-2 border-black rounded-full">
        <Icon size={size} className={hasError ? "text-[#e9423f]" : "text-[#d9a400]"} />
      </span>
      <span
        role="tooltip"
        className="hidden group-hover:block absolute right-0 top-full mt-1 z-30 w-64 p-2 cb-game-cream border-2 border-black text-left font-game font-bold text-base normal-case tracking-normal shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
      >
        {issues.map((issue, i) => (
          <span key={i} className={`block ${issue.severity === "error" ? "text-[#c0302d]" : "text-[#8a6a00]"}`}>
            {issue.message}
          </span>
        ))}
      </span>
    </span>
  );
}
