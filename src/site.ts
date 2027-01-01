/** Everything about this site that is the same on each page. */
export const site = {
  name: "domainwarden",
  toolName: "domainwarden",
  tool: "https://github.com/domainwarden/domainwarden",
  source: "https://github.com/domainwarden/web",
  /** After this many days a page says that its results are old. */
  oldAfterDays: 2,
  limits: "A change is not proof of an attack, and no change is not proof of safety.",
  menu: [
    ["index.html", "Projects"],
    ["method.html", "What the results mean"],
    ["join.html", "Join"],
  ] as [path: string, text: string][],
};
