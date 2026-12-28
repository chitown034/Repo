"""Bundle the website's interactive tools with the app.

Run on the downloaded pages before convert.py. For each tool below it:
1. writes assets/tools/<asset>.html: the tool's own markup, the page's styles and the
   tool's script, so it runs in the app's WebView exactly as on the website;
2. replaces the tool in the downloaded page with a marker
   (<div data-app-tool=...>), which convert.py turns into a "tool" block that the app
   shows as an "Open" card. The text around the tool stays native.

Usage: python3 -I web_tools.py <pages_dir> <assets_tools_dir> [chart.umd.js]
"""
import base64
import gzip
import os
import re
import sys

from bs4 import BeautifulSoup, Tag

BASE = "https://www.veteransresourcenetwork.org/"

# page, the section holding the tool, the section children that make up the tool (CSS
# selectors, in order), and how the card reads in the app.
TOOLS = [
    dict(page="benefits-by-va-rating", section="#rating-chart", parts=["div", "div"],
         asset="rating_chart", title="Pay and benefits by rating",
         desc="Pick a rating from 0 to 100% to see monthly pay and every benefit it opens up.",
         cta="Open Rating Chart"),
    dict(page="city-benefits", section="#find-city", parts=[".cx"],
         extra="table[data-k]",  # the finder reads each county's city table
         asset="city_finder", title="City benefits finder",
         desc="Pick your city and who you are to see what is open to you.",
         cta="Find My City"),
    dict(page="family-benefits", section="#champva", parts=[".cx"],
         asset="champva_checker", title="CHAMPVA eligibility check",
         desc="Answer a few questions to see if your family may qualify. Nothing is saved or sent.",
         cta="Check My Family"),
    dict(page="employment-assistance", section="#career-tools", parts=["div.g", "p", "p", "div"],
         asset="resume_match", title="Resume match checker",
         desc="Paste a job posting and your resume to see skill gaps. Nothing is saved or sent.",
         cta="Check My Resume"),
    dict(page="employment-assistance", section="#gs-pay", parts=["div.f", "h3", "div.tw"],
         asset="gs_pay", title="2027 GS pay by area",
         desc="Pick your locality pay area to see yearly pay for every grade and step.",
         cta="Look Up GS Pay"),
    dict(page="retirement-planning", section="#oc", parts=[".oc-grid"], deep=True,
         asset="stay_past_20", title="Stay-or-go calculator",
         desc="Compare staying in past 20 with retiring now, year by year, after tax.",
         cta="Run the Numbers"),
    dict(page="veteran-benefits-finder", section="#screener", parts=["div.f", "div.f", "p", "div.g"],
         asset="benefits_screener", title="Benefits screener",
         desc="Answer a few questions to see what you may qualify for. Nothing is saved or sent.",
         cta="Start the Screener", marker=False),
]

# A whole tool the website embeds as a compressed page in an iframe.
EMBEDS = [
    dict(page="retirement-planning", data="rpdata", frame="rpif", asset="retirement_planner",
         title="Retirement Planner",
         desc="Will the money last? Plan income, taxes, Social Security, Medicare, rentals and more, "
              "starting from an example household.",
         cta="Open Retirement Planner"),
]

# Calm, app-like page around the website's own tool styles.
APP_CSS = """
html{-webkit-text-size-adjust:100%}
body{margin:0;padding:14px 16px 48px;background:#F6F3EE;color:#0E1624;
 font:16px/1.5 -apple-system,BlinkMacSystemFont,"Inter","Segoe UI",Roboto,sans-serif}
.app-tool{max-width:760px;margin:0 auto}
.app-tool section{margin:0!important;padding:0!important;background:none!important;border:0!important}
.app-tool select,.app-tool input,.app-tool textarea{font-size:16px}
a{color:#14284B}
"""


def styles(soup):
    return "\n".join(s.string or "" for s in soup.find_all("style"))


def scripts_for(soup, root):
    """Inline scripts that look up an element inside root by id."""
    ids = {e.get("id") for e in root.find_all(id=True)} | ({root.get("id")} if root.get("id") else set())
    out = []
    for s in soup.find_all("script"):
        t = s.string or ""
        if not t.strip() or s.get("type") in ("application/ld+json",) or t.lstrip().startswith("H4sI"):
            continue
        refs = set(re.findall(r"""['"#]([\w-]+)['"]""", t))
        if refs & ids:
            out.append(t)
    return out


def shell(el):
    """Empty copies of el's ancestors (tag, id, class), so page CSS selectors still match."""
    chain = [p for p in el.parents if isinstance(p, Tag) and p.name not in ("html", "body", "[document]")]
    return [(p.name, p.get("id"), p.get("class")) for p in reversed(chain)]


def wrap(html, chain):
    for name, id_, cls in reversed(chain):
        attrs = (f' id="{id_}"' if id_ else "") + (f' class="{" ".join(cls)}"' if cls else "")
        html = f"<{name}{attrs}>{html}</{name}>"
    return html


def page(title, css, body, js, body_class=""):
    scripts = "".join(f"<script>{j}</script>" for j in js)
    cls = f' class="{body_class}"' if body_class else ""
    return (f"<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">"
            f"<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
            f"<base href=\"{BASE}\"><title>{title}</title><style>{css}</style><style>{APP_CSS}</style>"
            f"</head><body{cls}><div class=\"app-tool\">{body}</div>{scripts}</body></html>")


def marker(soup, t):
    m = soup.new_tag("div")
    m["data-app-tool"] = t["asset"]
    m["data-title"] = t["title"]
    m["data-desc"] = t["desc"]
    m["data-cta"] = t["cta"]
    return m


def matches(el, sel):
    """True when el matches a simple selector: "tag", ".class" or "tag.class"."""
    tag, _, cls = sel.partition(".")
    return (not tag or el.name == tag) and (not cls or cls in (el.get("class") or []))


def extract_tool(soup, t, out_dir):
    sec = soup.select_one(t["section"])
    if sec is None:
        raise SystemExit(f"{t['page']}: {t['section']} not found; update TOOLS in web_tools.py")
    if t.get("deep"):
        parts = [sec.select_one(t["parts"][0])]
    else:
        kids = [c for c in sec.children if isinstance(c, Tag)]
        # The tool is the first run of children matching parts, after the heading and intro.
        parts = []
        for i in range(len(kids)):
            run = kids[i:i + len(t["parts"])]
            if len(run) == len(t["parts"]) and all(matches(k, sel) for k, sel in zip(run, t["parts"])):
                parts = run
                break
    if not parts or parts[0] is None:
        raise SystemExit(f"{t['page']}: tool parts {t['parts']} not found in {t['section']}")
    js = scripts_for(soup, sec)
    if not js:
        raise SystemExit(f"{t['page']}: no script found for {t['section']}")
    # Keep the section itself (its id and class) so scripts and CSS still find it.
    inner = "".join(str(p) for p in parts)
    attrs = (f' id="{sec.get("id")}"' if sec.get("id") else "") + \
            (f' class="{" ".join(sec.get("class"))}"' if sec.get("class") else "")
    if t.get("deep"):
        between = []
        for p in parts[0].parents:
            if p is sec:
                break
            between.append(p)
        inner = wrap(inner, [(p.name, p.get("id"), p.get("class")) for p in reversed(between)])
    if t.get("extra"):
        # Page content the script reads but the tool screen should not show.
        inner += "<div hidden>" + "".join(str(x) for x in soup.select(t["extra"])) + "</div>"
    body = wrap(f"<section{attrs}>{inner}</section>", shell(sec))
    with open(os.path.join(out_dir, t["asset"] + ".html"), "w", encoding="utf-8") as f:
        f.write(page(t["title"], styles(soup), body, js))
    if t.get("marker", True):
        parts[0].replace_with(marker(soup, t))
        for p in parts[1:]:
            p.decompose()


def extract_embed(soup, e, out_dir, chart_js):
    data = soup.find(id=e["data"])
    frame = soup.find(id=e["frame"])
    if data is None or frame is None:
        raise SystemExit(f"{e['page']}: embedded tool {e['data']} not found; update EMBEDS in web_tools.py")
    html = gzip.decompress(base64.b64decode((data.string or "").strip())).decode("utf-8")
    if chart_js:
        # Bundle Chart.js so the planner's charts work offline.
        html = re.sub(r'<script src="https://cdn\.jsdelivr\.net/npm/chart\.js@[^"]+"></script>',
                      lambda _: "<script>" + chart_js + "</script>", html)
    with open(os.path.join(out_dir, e["asset"] + ".html"), "w", encoding="utf-8") as f:
        f.write(html)
    frame.parent.replace_with(marker(soup, e))
    data.decompose()


def main(pages_dir, out_dir, chart_path=None):
    chart_js = open(chart_path, encoding="utf-8").read() if chart_path else ""
    os.makedirs(out_dir, exist_ok=True)
    by_page = {}
    for t in TOOLS:
        by_page.setdefault(t["page"], []).append(("tool", t))
    for e in EMBEDS:
        by_page.setdefault(e["page"], []).append(("embed", e))
    for slug, items in by_page.items():
        path = os.path.join(pages_dir, slug + ".html")
        soup = BeautifulSoup(open(path, encoding="utf-8", errors="ignore"), "html.parser")
        for kind, item in items:
            if kind == "tool":
                extract_tool(soup, item, out_dir)
            else:
                extract_embed(soup, item, out_dir, chart_js)
            print(f"{slug:28s} -> assets/tools/{item['asset']}.html")
        with open(path, "w", encoding="utf-8") as f:
            f.write(str(soup))


if __name__ == "__main__":
    main(*sys.argv[1:4])
