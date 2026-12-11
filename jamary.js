/* @ds-bundle: {"format":4,"namespace":"Jamary","components":[{"name":"Button"},{"name":"Eyebrow"},{"name":"SectionHeading"},{"name":"AnimatedHeadline"},{"name":"BrushFrame"},{"name":"BrushDivider"},{"name":"WashSection"},{"name":"FeatureList"},{"name":"CircularTextBadge"},{"name":"Marquee"},{"name":"CtaBand"},{"name":"PostCard"},{"name":"Accordion"},{"name":"ContactForm"},{"name":"Header"},{"name":"Footer"},{"name":"ThemeHelper"},{"name":"Hero"},{"name":"SokLine"},{"name":"Mark"},{"name":"Affirmations"}]} */
(function () {
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;

  var ASSETS = {
    wordmark: "assets/fe1232b88ffa.svg",
    wordmarkLight: "assets/03e74ef70667.svg",
    emblem: "assets/c2a025755c36.svg",
    emblemLight: "assets/fd4feaa6970a.svg",
    emblemMono: "assets/d44489fb2ab5.svg"
  };

  var THEMES = [
    { id: "svijetla", label: "Svijetla", chips: ["--brand-white", "--brand-purple", "--brand-turquoise"] },
    { id: "ljubicasta", label: "Ljubičasta", chips: ["--brand-purple", "--brand-white", "--brand-turquoise"] },
    { id: "tirkizna", label: "Tirkizna", chips: ["--brand-turquoise", "--brand-white", "--brand-purple"] },
    { id: "kontrast", label: "Visoki kontrast", chips: ["--brand-black", "--brand-white", "--brand-purple"] }
  ];
  var THEME_KEY = "jamary-theme";

  function cx() { return Array.prototype.slice.call(arguments).filter(Boolean).join(" "); }

  /* Wraps the first occurrence of `word` in a string title with <mark class="jm-mark">. */
  function withMark(title, word) {
    if (!word || typeof title !== "string") { return title; }
    var i = title.indexOf(word);
    if (i < 0) { return title; }
    return [title.slice(0, i), h("mark", { key: "m", className: "jm-mark" }, word), title.slice(i + word.length)];
  }

  /* Two images, one for light grounds and one for purple; CSS shows the right one per palette. */
  function themedImg(light, dark, alt, className, style) {
    return [h("img", { key: "l", className: cx("jm-on-light", className), src: light, alt: alt, style: style }),
            h("img", { key: "d", className: cx("jm-on-dark", className), src: dark, alt: "", "aria-hidden": "true", style: style })];
  }

  /* ---------- public components ---------- */

  function Button(p) {
    var variant = p.variant || "primary";
    var tag = p.href ? "a" : "button";
    return h(tag, {
      href: p.href, type: p.href ? undefined : (p.type || "button"), onClick: p.onClick, disabled: p.disabled,
      className: cx("jm-btn", "jm-btn-" + variant, p.className)
    }, p.children, p.arrow ? h("span", { className: "jm-arrow", "aria-hidden": "true" }, "→") : null);
  }

  function Eyebrow(p) { return h("p", { className: cx("jm-eyebrow", p.className) }, p.children); }

  function SectionHeading(p) {
    var level = p.level || 2;
    var size = p.size === "xl" ? "jm-heading-xl" : p.size === "l" ? "jm-heading-l" : null;
    return h("div", { className: cx("jm-section-heading", p.className) },
      p.eyebrow ? h(Eyebrow, null, p.eyebrow) : null,
      h("h" + level, { className: cx("jm-heading", size) }, withMark(p.title, p.mark),
        p.scriptAccent ? h("span", { className: "jm-script-accent", "aria-hidden": "true" }, p.scriptAccent) : null),
      p.lead ? h("p", null, p.lead) : null);
  }

  function AnimatedHeadline(p) {
    var words = String(p.text || "").split(" ");
    var step = p.stepMs || 110;
    var level = p.level || 1;
    return h("h" + level, { className: cx("jm-heading", p.size === "l" ? "jm-heading-l" : "jm-heading-xl", p.className), "aria-label": p.text },
      words.map(function (w, i) {
        var bare = w.replace(/[.,!?]/g, "");
        var isEm = (p.emphasis || []).indexOf(bare) !== -1;
        var inner = isEm ? h("em", null, w) : w;
        if (p.mark && bare === p.mark) { inner = h("mark", { className: "jm-mark" }, inner); }
        return h(React.Fragment, { key: i },
          h("span", { className: "jm-anim-word", "aria-hidden": "true", style: { animationDelay: (i * step) + "ms" } }, inner),
          i < words.length - 1 ? " " : null);
      }));
  }

  function BrushFrame(p) {
    var style = p.tilt != null ? { "--jm-tilt": p.tilt + "deg" } : undefined;
    return h("figure", { className: cx("jm-frame", p.color ? "jm-frame-" + p.color : null, p.className), style: style },
      p.src ? h("img", { src: p.src, alt: p.alt || "", loading: "lazy", width: p.width, height: p.height }) : p.children,
      p.caption ? h("figcaption", null, p.caption) : null);
  }

  function BrushDivider(p) {
    // draw: the stroke paints itself in once it scrolls into view. size "l": a wider, bolder stroke. flip: mirrored, so two strokes never look stamped.
    var d = useState(!p.draw); var drawn = d[0]; var setDrawn = d[1];
    var ref = React.useRef(null);
    useEffect(function () {
      if (!p.draw || !ref.current || !("IntersectionObserver" in window)) { setDrawn(true); return undefined; }
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { setDrawn(true); io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px" });
      io.observe(ref.current);
      return function () { io.disconnect(); };
    }, []);
    // The observer watches an unclipped wrapper: a fully clipped element never counts as visible.
    var line = h("hr", { "aria-hidden": "true", className: cx("jm-divider", p.color ? "jm-divider-" + p.color : null, p.size === "l" ? "jm-divider-l" : null,
      p.flip ? "jm-divider-flip" : null, p.draw ? "jm-divider-draw" : null, p.draw && drawn ? "jm-drawn" : null, p.className) });
    return p.draw ? h("div", { ref: ref, className: "jm-divider-wrap" }, line) : line;
  }

  function WashSection(p) {
    return h(p.as || "section", { className: cx("jm-wash", "jm-wash-" + (p.wash || "soft"), p.className), "aria-labelledby": p.labelledBy }, p.children);
  }

  function FeatureList(p) {
    return h("ul", { className: cx("jm-features", p.columns === 2 ? "jm-features-2" : null, p.className) },
      (p.items || []).map(function (it, i) {
        return h("li", { key: i }, it.title ? h("strong", null, it.title + " ") : null, it.text || it);
      }));
  }

  function CircularTextBadge(p) {
    var id = "jm-ring-" + (p.id || "badge");
    var text = (p.text || "SVJESNO · ODRŽIVO · KRETANJE · ") + "";
    if (text.length < 40) { text = text + text; }
    return h("div", { className: cx("jm-badge", p.className), style: p.size ? { "--jm-badge-size": p.size + "px" } : undefined, role: "img", "aria-label": p.label || text },
      h("svg", { className: "jm-ring", viewBox: "0 0 200 200", "aria-hidden": "true" },
        h("defs", null, h("path", { id: id, d: "M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" })),
        h("text", { textLength: 512, lengthAdjust: "spacing" }, h("textPath", { href: "#" + id, startOffset: "0", textLength: 512, lengthAdjust: "spacing" }, text))),
      p.src ? h("img", { src: p.src, alt: "" }) : themedImg(ASSETS.emblem, ASSETS.emblemLight, ""));
  }

  function Marquee(p) {
    var items = p.items || ["UM odmara", "SRCE se smije", "TIJELO je aktivno"];
    var row = items.concat(items).concat(items).concat(items);
    return h("div", { className: cx("jm-marquee", p.className), role: "marquee", "aria-label": items.join(", ") },
      h("div", { className: "jm-marquee-track", "aria-hidden": "true" }, row.map(function (t, i) { return h("span", { key: i }, t); })));
  }

  // Her "BUDI TU I SAD" reel as live text: one affirmation at a time, at the pace of a slow breath.
  // Pausable (WCAG 2.2.2), runs only while on screen, and shows the whole list without motion for reduced-motion users.
  function Affirmations(p) {
    var items = p.items || ["Budi tu i sad", "Osjeti", "Poveži se s tijelom", "Izduži se i otvori", "Kreći se iz centra", "Surađuj s dahom", "Dopusti da te tijelo vodi"];
    var ms = p.interval || 4800;
    var i = useState(0); var idx = i[0]; var setIdx = i[1];
    var pl = useState(true); var playing = pl[0]; var setPlaying = pl[1];
    var vis = useState(false); var visible = vis[0]; var setVisible = vis[1];
    var calm = useState(false); var still = calm[0]; var setStill = calm[1];
    var ref = React.useRef(null);
    useEffect(function () {
      var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
      setStill(!!(mq && mq.matches));
      if (!("IntersectionObserver" in window) || !ref.current) { setVisible(true); return undefined; }
      var io = new IntersectionObserver(function (es) { setVisible(es[0].isIntersecting); }, { threshold: 0.35 });
      io.observe(ref.current);
      return function () { io.disconnect(); };
    }, []);
    useEffect(function () {
      if (!playing || !visible || still) { return undefined; }
      var t = setTimeout(function () { setIdx((idx + 1) % items.length); }, ms);
      return function () { clearTimeout(t); };
    }, [idx, playing, visible, still]);
    var running = playing && visible && !still;
    return h("section", { ref: ref, className: cx("jm-aff", still ? "jm-aff-still" : null, p.className), "aria-label": p.label || items[0],
        style: { "--jm-aff-ms": ms + "ms" } },
      h("ul", { className: "jm-hp" }, items.map(function (t, k) { return h("li", { key: k }, t); })),
      still ? h("p", { className: "jm-aff-list", "aria-hidden": "true" }, items.join(" · ")) :
        h(React.Fragment, null,
          h("p", { className: "jm-aff-count", "aria-hidden": "true" }, String(idx + 1).padStart(2, "0") + " / " + String(items.length).padStart(2, "0")),
          h("p", { key: idx, className: cx("jm-aff-line", running ? null : "jm-aff-held"), "aria-hidden": "true" }, items[idx] + "…"),
          h("div", { className: "jm-aff-controls" },
            h("div", { className: "jm-aff-steps" }, items.map(function (t, k) {
              return h("button", { key: k, type: "button", className: "jm-aff-step", "aria-label": (k + 1) + ". " + t, "aria-current": k === idx ? "step" : undefined,
                onClick: function () { setIdx(k); } },
                h("span", { key: k === idx ? "a" + idx + (running ? "r" : "p") : "i", className: k < idx ? "jm-aff-done" : k === idx ? (running ? "jm-aff-fill" : "jm-aff-done") : null }));
            })),
            h("button", { type: "button", className: "jm-aff-toggle", "aria-pressed": playing ? "false" : "true", "aria-label": playing ? "Pauziraj" : "Nastavi",
                onClick: function () { setPlaying(!playing); } },
              playing ? h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M5 3v10M11 3v10" }))
                      : h("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" }, h("path", { d: "M5 3l8 5-8 5z" }))))));
  }

  function CtaBand(p) {
    return h(WashSection, { wash: p.wash || "purple", className: cx("jm-cta", p.className) },
      h("div", { className: "jm-cta-inner" },
        p.eyebrow ? h(Eyebrow, null, p.eyebrow) : null,
        h("q", null, p.question),
        h("div", null, h(Button, { href: p.href || "#kontakt", variant: "primary", arrow: true }, p.cta || "Javi se"))));
  }

  function PostCard(p) {
    return h("a", { className: cx("jm-post", p.className), href: p.href || "#" },
      h("div", { className: "jm-post-media" }, p.image ? h("img", { src: p.image, alt: p.imageAlt || "", loading: "lazy" }) : null),
      p.category ? h(Eyebrow, null, p.category) : null,
      h("h3", null, p.title),
      p.meta ? h("p", null, p.meta) : null);
  }

  function Accordion(p) {
    return h("div", { className: cx("jm-accordion", p.className) },
      (p.items || []).map(function (it, i) {
        return h("details", { key: i, open: p.openIndex === i }, h("summary", null, it.q), h("div", null, it.a));
      }));
  }

  function ContactForm(p) {
    var t = Object.assign({
      name: "Ime i prezime", email: "E-mail", phone: "Telefon", phoneHint: "Neobavezno — ako ti je draži poziv.",
      message: "Poruka", messageHint: "Napiši ukratko što te zanima ili kako se osjećaš u tijelu.",
      consent: "Pristajem da Jamary koristi moje podatke samo kako bi mi odgovorio/la na upit.",
      submit: "Pošalji poruku", sending: "Šaljem…",
      okTitle: "Hvala ti!", okText: "Poruka je stigla. Javit ću ti se u roku od dva radna dana.", okSign: "Marija"
    }, p.labels || {});
    var st = useState(p.state || "idle"); var state = st[0]; var setState = st[1];
    var errors = p.errors || {};
    var okRef = React.useRef(null);
    useEffect(function () {
      if (state !== "success" || !okRef.current) { return; }
      var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      okRef.current.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
      okRef.current.focus({ preventScroll: true });
    }, [state]);
    if (state === "success") {
      return h("div", { className: "jm-form-success", role: "status", tabIndex: -1, ref: okRef },
        h("h3", null, t.okTitle), h("p", null, t.okText), h("span", { className: "jm-script" }, t.okSign));
    }
    function field(name, label, type, hint, required) {
      var err = errors[name];
      var props = { id: "jm-" + name, name: name, required: required, "aria-invalid": err ? "true" : undefined,
        "aria-describedby": (hint ? "jm-" + name + "-hint " : "") + (err ? "jm-" + name + "-err" : "") || undefined };
      return h("div", { className: "jm-field", "data-invalid": err ? "" : undefined },
        h("label", { htmlFor: "jm-" + name }, label + (required ? "" : "")),
        type === "textarea" ? h("textarea", props) : h("input", Object.assign({ type: type, autoComplete: name === "name" ? "name" : name === "email" ? "email" : name === "phone" ? "tel" : undefined }, props)),
        hint ? h("span", { className: "jm-hint", id: "jm-" + name + "-hint" }, hint) : null,
        err ? h("span", { className: "jm-error", id: "jm-" + name + "-err" }, err) : null);
    }
    return h("form", { className: cx("jm-form", p.className), noValidate: true, onSubmit: function (e) { e.preventDefault(); if (p.onSubmit) { p.onSubmit(e); } else { setState("success"); } } },
      field("name", t.name, "text", null, true),
      field("email", t.email, "email", null, true),
      field("phone", t.phone, "tel", t.phoneHint, false),
      field("message", t.message, "textarea", t.messageHint, true),
      h("div", { className: "jm-hp", "aria-hidden": "true" }, h("label", null, "Web", h("input", { name: "website", tabIndex: -1, autoComplete: "off" }))),
      h("label", { className: "jm-check" }, h("input", { type: "checkbox", required: true, name: "consent" }), h("span", null, t.consent)),
      errors.form ? h("p", { className: "jm-error", role: "alert" }, errors.form) : null,
      h("div", null, h(Button, { type: "submit", variant: "primary", arrow: state !== "sending", disabled: state === "sending" }, state === "sending" ? t.sending : t.submit)));
  }

  function Header(p) {
    var links = p.links || [{ label: "O meni", href: "#" }, { label: "SOK program", href: "#" }, { label: "Blog", href: "#" }, { label: "Kontakt", href: "#" }];
    var o = useState(!!p.menuOpen); var open = o[0]; var setOpen = o[1];
    var lang = p.lang || "hr";
    var ctaHref = p.ctaHref || "#kontakt";
    useEffect(function () {
      if (!open) { return undefined; }
      function onKey(e) { if (e.key === "Escape") { setOpen(false); } }
      document.addEventListener("keydown", onKey);
      return function () { document.removeEventListener("keydown", onKey); };
    }, [open]);
    function close() { setOpen(false); }
    function onLogo(e) {
      // Same page: jump straight to the top (no smooth-scroll ride through the page) and drop any #hash.
      var page = function (path) { return path.replace(/index\.html$/, ""); };
      var to = new URL(e.currentTarget.href, location.href);
      if (page(to.pathname) !== page(location.pathname)) { return; }
      e.preventDefault(); setOpen(false);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      if (location.hash) { history.replaceState(null, "", location.pathname + location.search); }
    }
    return h("header", { className: cx("jm-header", open ? "jm-header-open" : null, p.className) },
        h("a", { className: "jm-logo", href: p.homeHref || "/", "aria-label": "Jamary — naslovnica", onClick: onLogo },
          themedImg(ASSETS.wordmark, ASSETS.wordmarkLight, "Jamary")),
        h("nav", { className: "jm-nav", "aria-label": "Glavna navigacija" },
          links.map(function (l, i) { return h("a", { key: i, href: l.href, "aria-current": l.current ? "page" : undefined }, l.label); })),
        h("div", { className: "jm-header-actions" },
          h("div", { className: "jm-lang", role: "group", "aria-label": "Jezik" },
            h("a", { href: "#", hrefLang: "hr", lang: "hr", "aria-current": lang === "hr" ? "true" : undefined }, "HR"),
            h("a", { href: "#", hrefLang: "en", lang: "en", "aria-current": lang === "en" ? "true" : undefined }, "EN")),
          h(Button, { href: ctaHref, variant: "primary" }, p.cta || "Javi se"),
          h("button", { className: "jm-burger", "aria-expanded": open ? "true" : "false", "aria-controls": "jm-mobile-panel", "aria-label": open ? "Zatvori izbornik" : "Otvori izbornik", onClick: function () { setOpen(!open); } },
            h("span", null), h("span", null))),
        open ? h("nav", { id: "jm-mobile-panel", className: "jm-mobile-panel", "aria-label": "Izbornik" },
          links.map(function (l, i) { return h("a", { key: i, href: l.href, onClick: close, "aria-current": l.current ? "page" : undefined }, l.label); }),
          h("div", { style: { marginTop: "16px" }, onClick: close }, h(Button, { href: ctaHref, variant: "primary", arrow: true }, p.cta || "Javi se"))) : null);
  }

  function Footer(p) {
    var year = p.year || new Date().getFullYear();
    return h("footer", { className: cx("jm-footer", p.className) },
      h("div", { className: "jm-footer-grid" },
        h("div", null,
          h("img", { src: ASSETS.wordmarkLight, alt: "Jamary", style: { height: "72px", width: "auto" } }),
          h("p", { className: "jm-tagline" }, p.tagline || "Centar za holističko vježbanje i edukaciju")),
        h("div", null, h("h4", null, "Stranice"), h("ul", null,
          (p.links || [{ label: "O meni", href: "#" }, { label: "SOK program", href: "#" }, { label: "Blog", href: "#" }, { label: "Kontakt", href: "#" }])
            .map(function (l) { return h("li", { key: l.label }, h("a", { href: l.href }, l.label)); }))),
        h("div", null, h("h4", null, "Kontakt"), h("ul", null,
          h("li", null, p.email || "info@jamary.hr"), h("li", null, p.city || "Zagreb"), h("li", null, p.hours || "Radno vrijeme: po dogovoru"))),
        h("div", null, h("h4", null, "Prati"), h("ul", null,
          ["Instagram", "Facebook"].map(function (x) { return h("li", { key: x }, h("a", { href: "#" }, x)); })))),
      h("div", { className: "jm-footer-legal" },
        h("span", null, "© " + year + " Jamary, obrt za rekreaciju" + (p.owner ? ", vl. " + p.owner : "") + (p.oib ? " · OIB " + p.oib : "")),
        h("span", null, h("a", { href: "#" }, "Privatnost"), " · ", h("a", { href: "#" }, "Kolačići"))));
  }

  function ThemeHelper(p) {
    var themes = p.themes || THEMES;
    var start = (function () { try { return localStorage.getItem(THEME_KEY) || document.documentElement.getAttribute("data-theme") || themes[0].id; } catch (e) { return themes[0].id; } })();
    var s = useState(start); var theme = s[0]; var setTheme = s[1];
    var o = useState(!!p.open); var open = o[0]; var setOpen = o[1];
    useEffect(function () {
      document.documentElement.setAttribute("data-theme", theme);
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* private mode */ }
    }, [theme]);
    var panelId = "jm-helper-panel";
    return h("div", { className: cx("jm-helper", p.inline ? "jm-inline" : null, p.className) },
      open ? h("div", { id: panelId, className: "jm-helper-panel", role: "dialog", "aria-label": p.title || "Prilagodi prikaz" },
        h("h2", null, p.title || "Prilagodi prikaz"),
        h("p", null, p.text || "Odaberi paletu boja koja ti najviše odgovara. Pamtimo tvoj izbor."),
        h("fieldset", { className: "jm-swatches" },
          h("legend", { className: "jm-hp" }, "Paleta boja"),
          themes.map(function (th) {
            return h("label", { key: th.id, className: "jm-swatch" },
              h("input", { type: "radio", name: "jm-theme", value: th.id, checked: theme === th.id, onChange: function () { setTheme(th.id); } }),
              h("span", { className: "jm-swatch-chips", "aria-hidden": "true" }, th.chips.map(function (c, i) { return h("b", { key: i, style: { background: "var(" + c + ")" } }); })),
              th.label);
          }))) : null,
      h("button", { className: "jm-helper-btn", "aria-expanded": open ? "true" : "false", "aria-controls": panelId, "aria-label": p.buttonLabel || "Prilagodi prikaz", onClick: function () { setOpen(!open); } },
        h("span", { className: "jm-helper-dots", "aria-hidden": "true" }, h("i"), h("i"), h("i"))));
  }

  function Mark(p) { return h("mark", { className: cx("jm-mark", p.className) }, p.children); }

  function SokLine(p) {
    var text = p.text || "Svjesno Održivo Kretanje";
    var words = text.split(" ");
    return h(p.as || "p", { className: cx("jm-sok", p.size === "l" ? "jm-sok-l" : null, p.className) },
      h("span", { className: "jm-hp" }, text),
      words.map(function (w, i) {
        return h(React.Fragment, { key: i }, h("span", { "aria-hidden": "true" }, h("b", null, w.charAt(0)), w.slice(1)), i < words.length - 1 ? " " : null);
      }));
  }

  function Hero(p) {
    return h("section", { className: cx("jm-hero", p.wash === false ? null : "jm-wash-soft", p.className), "aria-labelledby": "jm-hero-title" },
      h("div", { className: "jm-hero-inner" },
        h("div", { className: "jm-hero-copy" },
          h(Eyebrow, null, p.eyebrow || "Centar za holističko vježbanje i edukaciju · Zagreb"),
          h("hr", { className: "jm-hero-rule", "aria-hidden": "true" }),
          h("h1", { id: "jm-hero-title", className: "jm-heading jm-heading-xl" }, p.title ? withMark(p.title, p.mark) :
            ["Tamo gdje ", h("em", { key: "e" }, "um"), " odmara, srce se ", h("mark", { key: "m", className: "jm-mark" }, "smije")]),
          p.sok === false ? null : h(SokLine, { size: "l" }),
          p.lead ? h("p", { className: "jm-hero-lead" }, p.lead) : null,
          h("div", { className: "jm-hero-actions" },
            h(Button, { href: p.primaryHref || "#sok", variant: "primary", arrow: true }, p.primary || "Otkrij SOK"),
            p.secondary === false ? null : h(Button, { href: p.secondaryHref || "#o-meni", variant: "link" }, p.secondary || "O meni"))),
        p.emblem ? h("div", { className: "jm-hero-emblem" }, themedImg(ASSETS.emblem, ASSETS.emblemLight, "")) : null));
  }

  window.Jamary = {
    Button: Button, Eyebrow: Eyebrow, SectionHeading: SectionHeading, AnimatedHeadline: AnimatedHeadline,
    BrushFrame: BrushFrame, BrushDivider: BrushDivider, WashSection: WashSection, FeatureList: FeatureList,
    CircularTextBadge: CircularTextBadge, Marquee: Marquee, CtaBand: CtaBand, PostCard: PostCard,
    Accordion: Accordion, ContactForm: ContactForm, Header: Header, Footer: Footer, ThemeHelper: ThemeHelper,
    Hero: Hero, SokLine: SokLine, Mark: Mark, Affirmations: Affirmations,
    THEMES: THEMES, ASSETS: ASSETS
  };
})();
