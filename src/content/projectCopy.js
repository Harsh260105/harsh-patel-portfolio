// Short, punchy row headlines for projects. Framing only: every fact shown
// under them comes from src/constants. Unknown projects fall back to the name.
const copy = {
  "Distributed Job Queue Engine": { punch: "Fail. Back off. Retry.", accent: "bg-tangerine" },
  "Recruitment Management Portal": { punch: "Hiring, end to end.", accent: "bg-cobalt" },
  FinWise: { punch: "Receipts in. Transactions out.", accent: "bg-lime" },
  "Urban Axis": { punch: "Listings, maps and live chat.", accent: "bg-tangerine" },
  Telemetry: { punch: "Offline? It queues.", accent: "bg-lime" },
  "LLM Gateway": { punch: "One endpoint. Many models.", accent: "bg-cobalt" },
};

export const projectCopy = (p) => copy[p.name] || { punch: p.name, accent: "bg-lime" };
