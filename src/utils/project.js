/**
 * Splits a techStack string into chips. Top-level commas separate items;
 * a "(planned: a, b)" group becomes separate chips flagged as planned.
 */
export const parseTech = (techStack = "") => {
  const items = [];
  let depth = 0;
  let buf = "";
  for (const ch of techStack) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      items.push(buf.trim());
      buf = "";
    } else buf += ch;
  }
  if (buf.trim()) items.push(buf.trim());

  return items.flatMap((item) => {
    const m = item.match(/^(.*?)\s*\(planned:\s*(.*)\)$/i);
    if (!m) return [{ label: item, planned: false }];
    const out = m[1] ? [{ label: m[1], planned: false }] : [];
    return out.concat(m[2].split(",").map((s) => ({ label: s.trim(), planned: true })));
  });
};

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
