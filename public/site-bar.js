// The one list of subjects. The bar on every page and the cards on the home page both read it.
// Add a subject with `npm run add -- "Subject name"`; see README, "Adding to the site".
// Each subject has a page at `href` and a catalogue.json beside it: [{kind, name, words, href}].
window.siteSubjects = [
  { id: "maths", name: "Maths", href: "/maths/index.html", blurb: "From counting to calculus, with a 3D scene to push around in every lesson." },
  { id: "electronics", name: "Electronics", href: "/electronics/index.html", blurb: "Start with a rubbed ruler, end with a speaker amplifier. Labs, builds and calculators." },
  { id: "programming", name: "Programming", href: "/programming/index.html", blurb: "" },
  // new subjects go above this line
];
{
  const bar = document.createElement("nav");
  bar.className = "site-bar";
  bar.setAttribute("aria-label", "Subjects");
  const here = location.pathname;
  const links = [{ name: "Home", href: "/" }, ...window.siteSubjects];
  for (const { name, href } of links) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = name;
    const folder = href.replace(/[^/]*$/, "");
    if (folder === "/" ? here === "/" || here === "/index.html" : here.startsWith(folder)) link.setAttribute("aria-current", "true");
    bar.append(link);
  }
  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.href = "/favicon.svg";
  document.head.append(icon);
  const style = document.createElement("style");
  style.textContent = `
.site-bar{display:flex;flex-wrap:wrap;gap:0 20px;padding:0 3%;background:#080911;border-bottom:1px solid #1f2433;font:500 12px/1 "JetBrains Mono",Consolas,ui-monospace,monospace}
.site-bar a{color:#9db2c0;text-decoration:none;padding:13px 0 11px;border-bottom:2px solid transparent}
.site-bar a:hover{color:#becfda}
.site-bar a[aria-current]{color:#49ace9;border-color:#49ace9}
.site-bar a:focus-visible{outline:2px solid #49ace9;outline-offset:-2px}
#sidebar .site-bar{padding:0 16px;gap:0 14px}
@media print{.site-bar{display:none}}`;
  document.currentScript.replaceWith(style, bar);
}
