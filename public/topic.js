// Runs subjects made with `npm run add`: lists the pages on the subject's front page,
// and saves which ones are done. The home page reads the same ticks.
(async () => {
  const folder = location.pathname.replace(/[^/]*$/, "");
  const subject = window.siteSubjects.find((s) => s.href.startsWith(folder));
  const key = `lab.${subject.id}`;
  let done = [];
  try { done = JSON.parse(localStorage.getItem(key))?.done ?? []; } catch {}
  const mark = (href, yes) => {
    done = done.filter((d) => d !== href);
    if (yes) done.push(href);
    try { localStorage.setItem(key, JSON.stringify({ done })); } catch {}
  };

  const button = document.getElementById("got-it");
  if (button) {
    const show = () => {
      const yes = done.includes(location.pathname);
      button.setAttribute("aria-pressed", yes);
      button.textContent = yes ? "Got it ✓" : "Mark as got it";
    };
    button.onclick = () => { mark(location.pathname, !done.includes(location.pathname)); show(); };
    show();
  }

  const list = document.getElementById("pages");
  if (list) {
    const pages = await (await fetch("catalogue.json")).json();
    if (!pages.length) list.textContent = "No pages yet.";
    for (const { kind, name, href } of pages) {
      const row = document.createElement("li"), box = document.createElement("input"), link = document.createElement("a"), tag = document.createElement("small");
      box.type = "checkbox"; box.checked = done.includes(folder + href); box.setAttribute("aria-label", `Got it: ${name}`);
      box.onchange = () => mark(folder + href, box.checked);
      link.href = href; link.textContent = name; tag.textContent = kind;
      row.append(box, link, tag); list.append(row);
    }
  }
})();
