"""Convert downloaded site pages into structured JSON content for the Flutter app.

Usage: python3 -I convert.py <pages_dir> <out_json>
"""
import json
import os
import re
import sys
from urllib.parse import urljoin

from bs4 import BeautifulSoup, Comment, NavigableString, Tag

BASE = "https://www.veteransresourcenetwork.org"
BLOCK = {"p", "div", "li", "ul", "ol", "section", "table", "tr", "td", "th", "details",
         "iframe", "form", "h1", "h2", "h3", "h4", "h5", "h6", "article", "header",
         "footer", "nav", "figure", "blockquote", "dl", "dt", "dd"}
HEAD = {"h1", "h2", "h3", "h4", "h5", "h6"}
CTA = re.compile(r"^(learn more|visit site|open|read|read more|start|go|view|click here|more|"
                 r"apply|sign up|register|watch|details|see more|visit|explore|get started)\W*$", re.I)
SITEWIDE = [
    "Verified 501(c)(3) on Candid",
    "Active Duty Veteran and Hometown Hero Home-Owners Club, Inc. is a Temecula",
    "Hometown Hero Homeowners Club, Inc. is a Temecula, California nonprofit providing",
    "Benefits Finder · Career Command Center",
    "Call Active Duty Veteran And Hometown Hero",
    "Thanks! Your form has been sent.",
    "By placing this call you agree",
    "this call may be recorded by",
]
# Site-wide fragments dropped only when a block is exactly this text.
SITEWIDE_EXACT = {"Terms and Conditions of Use"}
FOOTER_LINKS = {"Benefits Finder", "Career Command Center", "Housing & Utility Help",
                "VA Home Buying Webinar", "Calculators"}
SKIP_PAGES = {"sitemap", "veteran-benefits-finder", "career-command-center"}


def clean(t):
    t = re.sub(r"\s+", " ", t or "").replace("\xa0", " ").strip()
    return t


def norm_url(href):
    if not href:
        return None
    href = href.strip()
    if href.startswith("#") or href.lower().startswith("javascript"):
        return None
    if href.startswith(("tel:", "mailto:", "sms:")):
        return href
    u = urljoin(BASE + "/", href)
    if u.startswith(BASE):
        path = u[len(BASE):].split("?")[0]
        frag = ""
        if "#" in path:
            path, frag = path.split("#", 1)
        slug = path.strip("/") or "home"
        return "app://" + slug + (("#" + frag) if frag else "")
    return u


def inline_text(el):
    """Text of an element with inline tags joined as written (no stray spaces before punctuation)."""
    parts = []
    for d in el.descendants:
        if isinstance(d, Comment):
            continue
        if isinstance(d, NavigableString):
            parts.append(str(d))
        elif isinstance(d, Tag) and d.name == "br":
            parts.append(" ")
    t = clean("".join(parts))
    return re.sub(r"\s+([.,;:!?)])", r"\1", t)


def rich(el):
    """A paragraph or list item with inline links: its full text plus each link, in order.

    Returns None when the element is only a single link (it stays a link row)."""
    text = inline_text(el)
    links = []
    for a in el.find_all("a"):
        url = norm_url(a.get("href"))
        label = inline_text(a)
        if url and label and label in text:
            links.append({"text": label, "url": url})
    if not text:
        return None
    # Nothing but links (a row of buttons): each stays its own link.
    rest = text
    for a in el.find_all("a"):
        rest = rest.replace(inline_text(a), "", 1)
    if not re.search(r"\w", rest):
        return None
    if len(links) == 1 and re.sub(r"\W", "", links[0]["text"]) == re.sub(r"\W", "", text):
        return None
    return {"text": text, "links": links} if links else {"text": text}

def answer(el):
    """Text of an expandable section, one line per paragraph, heading or list item, plus its links."""
    lines, links, run = [], [], []

    def flush(prefix=""):
        t = re.sub(r"\s+([.,;:!?)])", r"\1", clean("".join(run)))
        run.clear()
        if t:
            lines.append(prefix + t)

    def visit(node, prefix=""):
        for ch in node.children:
            if isinstance(ch, Comment):
                continue
            if isinstance(ch, NavigableString):
                run.append(str(ch))
            elif isinstance(ch, Tag) and ch.name not in ("script", "style", "svg", "summary"):
                if ch.name == "a":
                    url, label = norm_url(ch.get("href")), inline_text(ch)
                    if url and label:
                        links.append({"text": label, "url": url})
                if ch.name == "br":
                    run.append(" ")
                elif ch.name in BLOCK:
                    flush(prefix)
                    if ch.name in HEAD and lines:
                        lines.append("")  # space before a sub-heading
                    visit(ch, "• " if ch.name == "li" else prefix)
                    flush("• " if ch.name == "li" else prefix)
                else:
                    visit(ch, prefix)

    visit(el)
    flush()
    return "\n".join(lines), links


def has_block(el):
    return any(isinstance(d, Tag) and d.name in BLOCK for d in el.descendants)


def yt_id(src):
    m = re.search(r"(?:embed/|v=|youtu\.be/)([A-Za-z0-9_-]{11})", src or "")
    return m.group(1) if m else None


def parse_form(form):
    fields = []
    seen = set()
    upload = "cfs-field--upload"
    for ctl in form.find_all(lambda t: t.name in ("input", "select", "textarea") or upload in (t.get("class") or [])):
        if ctl.name == "div":  # file upload box, which has no <input> of its own
            label = clean(ctl.find("label").get_text(" "))
            fields.append({"name": ctl.get("data-field-key") or label, "label": label, "type": "file",
                           "required": False})
            continue
        name = ctl.get("name") or ""
        typ = ctl.get("type") or ctl.name
        if typ in ("hidden", "submit", "button") or name.startswith("__") or name in seen:
            continue
        seen.add(name)
        label = ""
        if ctl.get("id"):
            lab = form.find("label", attrs={"for": ctl["id"]})
            if lab:
                label = clean(lab.get_text(" "))
        if not label:
            grp = ctl.find_parent(class_=re.compile("form-group|field|form-item"))
            lab = grp.find("label") if grp else None
            if not lab:
                prev = ctl.find_previous(["label", "legend", "p", "span", "div"])
                lab = prev
            label = clean(lab.get_text(" ")) if lab else name
        f = {"name": name, "label": label, "type": typ,
             "required": ctl.has_attr("required") or "required" in " ".join(ctl.get("class") or [])}
        if ctl.get("placeholder"):
            f["placeholder"] = ctl["placeholder"]
        if ctl.name == "select":
            f["type"] = "select"
            f["options"] = [clean(o.get_text(" ")) for o in ctl.find_all("option") if clean(o.get_text(" "))]
        if typ in ("radio", "checkbox"):
            opts = [clean((r.find_next(string=True) or "")) for r in form.find_all("input", attrs={"name": name})]
            f["options"] = [o for o in opts if o]
            grp = ctl.find_parent(class_=re.compile("form-group|field|form-item"))
            lab = grp.find(["label", "legend"]) if grp else None
            if lab:
                f["label"] = clean(lab.get_text(" "))
        fields.append(f)
    return fields


def cell(td):
    """A table cell: plain text, or {text, url} when the cell is (or starts with) a link."""
    t = clean(td.get_text(" "))
    a = td.find("a")
    url = norm_url(a.get("href")) if a else None
    return {"text": t, "url": url} if url and t else t


def parse_table(table):
    rows = [tr for tr in table.find_all("tr") if tr.find_parent("table") is table]
    if not rows:
        return None
    head = []
    if rows[0].find("th") and not rows[0].find("td"):
        head = [clean(c.get_text(" ")) for c in rows[0].find_all(["th", "td"])]
        rows = rows[1:]
    body = [[cell(c) for c in tr.find_all(["th", "td"])] for tr in rows]
    body = [r for r in body if any((c if isinstance(c, str) else c["text"]) for c in r)]
    if not body:
        return None
    out = {"head": head, "rows": body}
    cap = table.find("caption")
    if cap and clean(cap.get_text(" ")):
        out["caption"] = clean(cap.get_text(" "))
    return out


def named_link_item(li):
    """<li><strong><a>Name</a>:</strong> what it is ...</li> becomes a resource card."""
    if has_block(li):
        return None
    first = next((c for c in li.children if not (isinstance(c, NavigableString) and not c.strip())), None)
    if not isinstance(first, Tag):
        return None
    a = first if first.name == "a" else None
    if first.name in ("strong", "b") and len(first.find_all("a")) == 1:
        rest = clean(first.get_text(" ").replace(first.a.get_text(" "), "", 1))
        if rest in ("", ":", "-", "–", "—"):
            a = first.a
    if a is None or not norm_url(a.get("href")):
        return None
    title = clean(a.get_text(" "))
    full = clean(li.get_text(" "))
    i = full.find(title)
    desc = clean(full[i + len(title):] if i >= 0 else full).lstrip(":-–— ").strip()
    if not title or len(desc) < 15:
        return None
    desc = desc[:1].upper() + desc[1:]
    return {"title": title, "badge": "", "desc": desc, "url": norm_url(a.get("href")), "cta": ""}


class Walker:
    def __init__(self):
        self.out = []

    def emit(self, **kw):
        self.out.append(kw)

    def walk(self, el):
        for ch in el.children:
            if isinstance(ch, Comment):
                continue
            if isinstance(ch, NavigableString):
                t = clean(str(ch))
                if t and el.name not in ("ul", "ol", "table", "tr"):
                    self.emit(t="text", text=t)
                continue
            if not isinstance(ch, Tag):
                continue
            self.node(ch)

    def node(self, el):
        n = el.name
        if el.has_attr("data-app-tool"):
            # A website tool bundled by web_tools.py; the app opens it from a card.
            self.emit(t="tool", asset=el["data-app-tool"], title=el.get("data-title", ""),
                      desc=el.get("data-desc", ""), cta=el.get("data-cta", ""))
            return
        card = tile(el)
        if card and card["title"] and (card["desc"] or card["url"]):
            self.emit(t="card", **card)
            return
        if n in ("script", "style", "noscript", "svg", "img", "button", "select", "input",
                 "textarea", "label", "option", "br", "hr", "picture", "source"):
            return
        if n == "details":
            s = el.find("summary")
            q = clean(s.get_text(" ")) if s else ""
            if s:
                s.extract()
            a, links = answer(el)
            if q and a:
                self.emit(t="faq", q=q, a=a, **({"links": links} if links else {}))
            return
        if n == "iframe":
            vid = yt_id(el.get("src") or el.get("data-src"))
            if vid:
                self.emit(t="video", id=vid, title=clean(el.get("title")))
            return
        if n == "form":
            self.emit(t="form", fields=parse_form(el))
            return
        if n == "table":
            tbl = parse_table(el)
            if tbl:
                self.emit(t="table", **tbl)
            return
        if n == "a":
            url = norm_url(el.get("href"))
            if has_block(el):
                heads = el.find_all(list(HEAD))
                title = clean(heads[0].get_text(" ")) if heads else ""
                tag = el.find(class_=re.compile("tag|eyebrow|badge|label"))
                more = el.find(class_=re.compile("more|cta"))
                badge = clean(tag.get_text(" ")) if tag else ""
                ps = [clean(p.get_text(" ")) for p in el.find_all(["p", "small"]) if clean(p.get_text(" "))]
                if url and (title or ps):
                    self.emit(t="card", title=title or ps.pop(0), badge=badge,
                              desc=" ".join(ps), url=url,
                              cta=clean(more.get_text(" ")) if more else "")
                elif url and clean(el.get_text(" ")):
                    # A button whose label sits in a <div> ("Learn More").
                    self.emit(t="link", text=clean(el.get_text(" ")), url=url)
                return
            text = clean(el.get_text(" "))
            if not text and el.find("i"):  # icon-only social link
                text = clean(el.get("aria-label"))
            if url:
                self.emit(t="link", text=text, url=url)
            return
        if n in HEAD:
            t = clean(el.get_text(" "))
            if t:
                self.emit(t="h", level=int(n[1]), text=t)
            return
        if n in ("ul", "ol"):
            for li in el.find_all("li", recursive=False):
                card = named_link_item(li)
                if card:
                    self.emit(t="card", **card)
                    continue
                if not has_block(li) and li.find("a"):
                    r = rich(li)
                    if r:
                        self.emit(t="bullet", **r)
                    else:
                        self.walk(li)
                elif has_block(li):
                    self.walk(li)
                else:
                    t = clean(li.get_text(" "))
                    if t:
                        self.emit(t="bullet", text=t)
            return
        if not has_block(el) and el.find("a") and n not in ("div", "section", "article"):
            r = rich(el)
            if r:
                self.emit(t="text", **r)
                return
        if not has_block(el) and not el.find("a"):
            t = clean(el.get_text(" "))
            if t:
                cls = " ".join(el.get("class") or [])
                if "eyebrow" in cls:
                    self.emit(t="eyebrow", text=t)
                elif "ah-stat" in cls:
                    b = el.find("b")
                    s = el.find("span")
                    self.emit(t="stat", value=clean(b.get_text()) if b else t,
                              label=clean(s.get_text()) if s else "")
                else:
                    self.emit(t="text", text=t)
            return
        self.walk(el)


def postprocess(tokens):
    # drop sitewide boilerplate
    # Drop site-wide header/footer text, but never a FAQ answer that happens to repeat it.
    toks = [x for x in tokens
            if x.get("t") == "faq" or not (any(s in json.dumps(x, ensure_ascii=False) for s in SITEWIDE)
                                           or x.get("text") in SITEWIDE_EXACT)]
    # drop trailing footer quick links
    while toks and ((toks[-1]["t"] == "text" and toks[-1]["text"] == "·") or
                    (toks[-1]["t"] == "link" and toks[-1]["text"] in FOOTER_LINKS)):
        toks.pop()
    toks = [x for x in toks if not (x["t"] == "text" and x["text"] in ("·", "|"))]
    # drop empty-text links (image links) and their dupes
    toks = [x for x in toks if not (x["t"] == "link" and not x["text"])]
    out = []
    i = 0
    while i < len(toks):
        x = toks[i]
        # heading (+ small heading / texts) followed by CTA link => card
        if x["t"] == "h" and x["level"] >= 2:
            j = i + 1
            badge, desc = "", []
            while j < len(toks) and j - i <= 6:
                y = toks[j]
                if y["t"] == "h" and y["level"] >= 4 and y["level"] > x["level"] and not badge:
                    badge = y["text"]
                elif y["t"] == "text" and len(y["text"]) < 400:
                    desc.append(y["text"])
                else:
                    break
                j += 1
            if j < len(toks) and toks[j]["t"] == "link" and CTA.match(toks[j]["text"] or ""):
                out.append(dict(t="card", title=x["text"], badge=badge, desc=" ".join(desc),
                                url=toks[j]["url"], cta=toks[j]["text"].title()))
                i = j + 1
                # swallow repeated CTA links to same url
                while i < len(toks) and toks[i]["t"] == "link" and toks[i]["url"] == out[-1]["url"]:
                    i += 1
                continue
        # video followed by its caption heading/text
        if x["t"] == "video":
            j = i + 1
            if j < len(toks) and toks[j]["t"] == "h":
                x = dict(x, title=toks[j]["text"])
                j += 1
                if j < len(toks) and toks[j]["t"] == "text" and len(toks[j]["text"]) < 80:
                    x["source"] = toks[j]["text"]
                    j += 1
            out.append(x)
            i = j
            continue
        out.append(x)
        i += 1
    # merge consecutive identical tokens
    final = []
    for x in out:
        if final and final[-1] == x:
            continue
        if x["t"] == "text" and final and final[-1]["t"] == "card" and x["text"] in (final[-1]["desc"], final[-1]["title"]):
            continue
        final.append(x)
    return final


def tile(el):
    """A website tile, <div class="k"><small>Label</small><h4>Title</h4><p>...</p><a>Learn more</a></div>,
    as one card. Links inside the description are kept in "links"; the button below it is the card's own link.
    Tiles with several buttons are left to the general walk."""
    if el.name != "div" or "k" not in (el.get("class") or []):
        return None
    heads, links = el.find_all(list(HEAD)), [a for a in el.find_all("a") if norm_url(a.get("href"))]
    paras = el.find_all("p")
    buttons = [a for a in links if not any(p in a.parents for p in paras)] or links[:1]
    inline = [a for a in links if a not in buttons] if len(links) > 1 else []
    if len(heads) != 1 or len(buttons) > 1 or el.find(["table", "ul", "ol", "details", "iframe", "form"]):
        return None
    a = buttons[0] if buttons else None
    if len(links) > 1 and any(p in a.parents for p in paras):
        inline = links  # every link is part of the text
    small = el.find("small")
    desc = []
    for p in el.find_all("p"):
        t = inline_text(p)
        if t and not (a and p.find("a") is a and t == inline_text(a)):
            desc.append(t)
    cta = re.sub(r"\s*[\u203a>]+$", "", inline_text(a)) if a else ""
    if a and any(p in a.parents for p in el.find_all("p")) and any(cta in d for d in desc):
        cta = ""  # the link is part of the sentence, not a button
    card = {"title": inline_text(heads[0]), "badge": inline_text(small) if small else "",
            "desc": " ".join(desc), "url": norm_url(a.get("href")) if a else "", "cta": cta}
    if inline:
        card["links"] = [{"text": inline_text(x), "url": norm_url(x.get("href"))} for x in inline]
    return card


def sections_of(body, anchors):
    """The page's row of "jump to section" buttons: each label with the heading it goes to."""
    out, seen = [], set()
    for box in body.find_all(["nav", "div", "p"]):
        jumps = [a for a in box.find_all("a", href=True, recursive=False) if a["href"].startswith("#")]
        if len(jumps) < 3:
            continue
        for a in jumps:
            head = anchors.get(a["href"][1:])
            if head and a["href"] not in seen:
                seen.add(a["href"])
                out.append({"text": inline_text(a), "heading": head})
    return out


def anchors_of(soup):
    """Element id -> text of the heading it starts, so app://page#id links can scroll there."""
    out = {}
    for el in soup.find_all(id=True):
        if el.name in HEAD:
            h = el
        else:
            h = el.find(list(HEAD)) or el.find_next(list(HEAD))
        text = clean(h.get_text(" ")) if h else ""
        if text and el["id"] not in out:
            out[el["id"]] = text
    return out


def convert_page(path):
    soup = BeautifulSoup(open(path, encoding="utf-8", errors="ignore"), "html.parser")
    for t in soup(["script", "style", "noscript", "head"]):
        t.decompose()
    for t in soup.select("header, footer, nav"):
        t.decompose()
    anchors = anchors_of(soup)
    body = soup.body or soup
    title_el = body.find("h1")
    w = Walker()
    w.walk(body)
    toks = postprocess(w.out)
    title = clean(title_el.get_text(" ")) if title_el else ""
    # remove the h1 itself from blocks, keep an intro
    toks = [x for x in toks if not (x["t"] == "h" and x["level"] == 1)]
    page = {"title": title, "blocks": toks, "anchors": anchors}
    sections = sections_of(body, anchors)
    if sections:
        page["sections"] = sections
    return page


def main():
    src, out = sys.argv[1], sys.argv[2]
    pages = {}
    for f in sorted(os.listdir(src)):
        if not f.endswith(".html"):
            continue
        slug = f[:-5]
        if slug in SKIP_PAGES:
            continue
        pages[slug] = convert_page(os.path.join(src, f))
    # Keep only the anchors that some link in the content points to.
    used = set(re.findall(r"app://([a-z0-9-]+)#([A-Za-z0-9_-]+)", json.dumps(pages)))
    for slug, page in pages.items():
        keep = {k: v for k, v in page.pop("anchors").items() if (slug, k) in used}
        if keep:
            page["anchors"] = keep
    json.dump(pages, open(out, "w"), ensure_ascii=False, indent=0)
    for k, v in pages.items():
        c = {}
        for b in v["blocks"]:
            c[b["t"]] = c.get(b["t"], 0) + 1
        print(f"{k:45s} {v['title'][:40]:40s} {c}")


if __name__ == "__main__":
    main()
