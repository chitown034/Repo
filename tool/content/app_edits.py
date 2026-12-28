"""App-specific edits applied after convert.py, so a site refresh keeps them.

- No street address in the app.
- "Temecula" is kept as a place name (relocation, Vet Center) but not where it says where
  the organization is based.
- The Contact page's day-by-day hours become one line.
- Empty category-heading lists left by the website's search widget are dropped.
- Sentences split around links are rejoined; "[link] description" pairs become resource rows;
  stray one-letter lines and headings with nothing under them are dropped.
- The Federal Benefits Guide's label-and-link lists become one card per benefit and per state.

Usage: python3 -I app_edits.py <site.json>   (edits the file in place)
"""
import json
import re
import sys

ORG_LOCATION = [
    (" · Temecula, CA · ", " · "),
    ("a 501(c)(3) nonprofit based in Temecula, California (EIN", "a 501(c)(3) nonprofit (EIN"),
    ("is a Temecula, California 501(c)(3) nonprofit", "is a Southern California 501(c)(3) nonprofit"),
    ("proud to be a Temecula, California 501(c)(3) nonprofit", "proud to be a Southern California 501(c)(3) nonprofit"),
    ("based in Temecula, California", "based in Southern California"),
    ("is a Temecula-based 501(c)(3) nonprofit", "is a Southern California 501(c)(3) nonprofit"),
    ("is a Temecula based 501(c)(3) nonprofit", "is a Southern California 501(c)(3) nonprofit"),
    ("Temecula and Southern California, including", "Southern California, including"),
    ("Meetings are by appointment only in Temecula, CA.", "Meetings are by appointment only."),
]
ADDRESS = re.compile(r"41150 Crooked Stick|Temecula, CA 92591", re.I)
DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]


# The website's page-footer disclaimer ("... is a Temecula, CA 501(c)(3) nonprofit and is not affiliated
# with ... Veterans Affairs."). The app shows its own disclaimer under every page.
FOOTER_DISCLAIMER = re.compile(
    r"\s*Active Duty Veteran and Hometown Hero Home-?owners Club, Inc\. is a Temecula.*?Veterans Affairs\.", re.I)


def fix_text(s):
    s = FOOTER_DISCLAIMER.sub("", s)
    for a, b in ORG_LOCATION:
        s = s.replace(a, b)
    return s


def walk(x):
    if isinstance(x, dict):
        return {k: walk(v) for k, v in x.items()}
    if isinstance(x, list):
        return [walk(v) for v in x]
    if isinstance(x, str):
        return fix_text(x)
    return x


def compact_hours(blocks):
    out, i = [], 0
    while i < len(blocks):
        b = blocks[i]
        if b.get("t") == "text" and b.get("text") == "Hours":
            seq = blocks[i + 1:i + 15]
            pairs = [(seq[k].get("text"), seq[k + 1].get("text")) for k in range(0, len(seq) - 1, 2)]
            if len(pairs) == 7 and [d for d, _ in pairs] == DAYS:
                open_days = [(d, h) for d, h in pairs if h != "Closed"]
                hours = {h for _, h in open_days}
                if len(hours) == 1 and open_days:
                    h = hours.pop().replace(" - ", " to ").replace("PST", "Pacific")
                    closed = [d for d, t in pairs if t == "Closed"]
                    if closed == ["Sunday", "Saturday"]:
                        closed = ["Saturday", "Sunday"]
                    line = f"Hours: {open_days[0][0]} to {open_days[-1][0]}, {h}."
                    if closed:
                        line += " Closed " + " and ".join(closed) + "."
                    out.append({"t": "text", "text": line})
                    i += 15
                    continue
        out.append(b)
        i += 1
    return out


def drop_empty_heading_lists(blocks):
    """Website search widgets leave a list of category headings with nothing under them
    (and a "Resources Search" label). Drop runs of 4+ same-level headings with no content."""
    blocks = [b for b in blocks if not (b.get("t") == "h" and b.get("text", "").strip() == "Resources Search")]
    out, i = [], 0
    while i < len(blocks):
        j = i
        while j < len(blocks) and blocks[j].get("t") == "h" and blocks[j].get("level") == blocks[i].get("level"):
            j += 1
        if blocks[i].get("t") == "h" and j - i >= 4:
            i = j
            continue
        out.append(blocks[i])
        i += 1
    return out


CONTINUES = re.compile(r"^[,.;:)!?]|^(or|and|to|for|at|on|in|with|then|so|pages?)\b|^[a-z]")
# Text that stops mid-sentence right before a link ("on our", "and", "visit the", a comma).
JOINS = re.compile(r"(\b(and|or|our|the|with|to|on|in|for|of|a|an|your|at|by|from|use|see|visit|try|via|free)|,|\()$", re.I)


def link_descriptions(blocks):
    """'[Hire Heroes USA] free mock interviews with a career coach' becomes one resource row,
    when the link starts its own line (not in the middle of a sentence)."""
    out, i = [], 0
    while i < len(blocks):
        b = blocks[i]
        prev = out[-1] if out else None
        nxt = blocks[i + 1] if i + 1 < len(blocks) else None
        mid_sentence = prev is not None and prev.get("t") == "text" and JOINS.search(prev["text"].strip())
        if (b.get("t") == "link" and nxt and nxt.get("t") == "text" and not mid_sentence
                and re.match(r"^[a-z]", nxt["text"].strip()) and len(nxt["text"].strip()) > 20
                and not JOINS.search(nxt["text"].strip())):
            d = nxt["text"].strip()
            out.append({"t": "card", "title": b["text"], "desc": d[0].upper() + d[1:], "url": b["url"]})
            i += 2
            continue
        out.append(b)
        i += 1
    return out


def merge_link_sentences(blocks, loose=True):
    """'Compare our' [training programs] ',' [certifications] 'pages.' becomes one sentence,
    with the links as buttons right after it."""
    out, i = [], 0
    while i < len(blocks):
        chain = [blocks[i]] if blocks[i].get("t") in ("text", "link") else []
        j = i + 1
        while chain and j < len(blocks):
            last, nxt = chain[-1], blocks[j]
            t = last["text"].strip() if last["t"] == "text" else ""
            if last["t"] == "text" and nxt.get("t") == "link" and (
                    JOINS.search(t) or (loose and len(t) <= 40 and not re.search(r"[.!?:]$", t))):
                chain.append(nxt)
            elif last["t"] == "link" and nxt.get("t") == "text" and CONTINUES.match(nxt["text"].strip()):
                chain.append(nxt)
            else:
                break
            j += 1
        if len(chain) < 2 or not any(b["t"] == "link" for b in chain) or not any(b["t"] == "text" for b in chain):
            out.append(blocks[i])
            i += 1
            continue
        sentence = re.sub(r"\s+([,.;:!?)])", r"\1", " ".join(b["text"].strip() for b in chain))
        sentence = re.sub(r"\(\s+", "(", sentence)
        if not re.search(r"[.!?:]$", sentence):
            sentence += "."
        out.append({"t": "text", "text": sentence[:1].upper() + sentence[1:]})
        out.extend(dict(b, text=b["text"][:1].upper() + b["text"][1:]) for b in chain if b["t"] == "link")
        i = j
    return out


def drop_stray_letters(blocks):
    """Big decorative letters (the S, T, A, R of the STAR method) arrive as one-letter lines."""
    return [b for b in blocks if not (b.get("t") == "text" and re.fullmatch(r"[A-Z]", b.get("text", "").strip()))]


def drop_empty_headings(blocks):
    """A heading with nothing under it (the next block is a heading of the same or higher level)."""
    out = []
    for i, b in enumerate(blocks):
        nxt = blocks[i + 1] if i + 1 < len(blocks) else None
        if b.get("t") == "h" and (nxt is None or (nxt.get("t") == "h" and nxt.get("level", 9) <= b.get("level", 9))):
            continue
        out.append(b)
    return out


# Pages whose screens read their blocks directly (people, quotes, home sections): left as they are.
KEEP_HEADINGS = {"board-members", "testimonials", "home"}


WEB_FILTER_TEXT = re.compile(
    r"^(Type a word such as .*|Showing all \d+ \w+\.|Everything( \w+)+ and history|\d+ opportunities\. Checked .*)$"
)


def drop_web_filters(blocks):
    """Remove the website's search-box and filter-chip text; the app has its own search."""
    out = []
    for b in blocks:
        if b.get("t") == "text" and WEB_FILTER_TEXT.match(b["text"].strip()):
            continue
        if b.get("t") == "h" and b["text"].strip() == "What do you need?":
            continue
        out.append(b)
    return out


def tiles_to_cards(blocks):
    """Website tiles (optional short label, h4 title, description, optional link) become cards."""
    out = []
    i = 0
    while i < len(blocks):
        b = blocks[i]
        if b.get("t") == "h" and b.get("level") == 4:
            badge = ""
            prev = out[-1] if out else None
            if prev and prev.get("t") == "text" and len(prev["text"]) <= 60 and not prev["text"].rstrip().endswith((".", ":", "?", "!")):
                badge = out.pop()["text"].strip()
            j = i + 1
            desc = []
            while j < len(blocks) and blocks[j].get("t") == "text" and len(desc) < 2:
                desc.append(blocks[j]["text"].strip())
                j += 1
            url = cta = ""
            if j < len(blocks) and blocks[j].get("t") == "link":
                url = blocks[j]["url"]
                cta = re.sub(r"\s*[\u203a>]+$", "", blocks[j]["text"]).strip()
                j += 1
            if desc or url:
                out.append({"t": "card", "title": b["text"], "desc": " ".join(desc), "url": url, "badge": badge, "cta": cta})
                i = j
                continue
            if badge:
                out.append({"t": "text", "text": badge})
        out.append(b)
        i += 1
    return out


STATE_CODES = re.compile(r"(?:[A-Z]{2} ){10,}[A-Z]{2}")


def benefit_label_cards(blocks):
    """The Federal Benefits Guide lists "Name:", a sentence and "Link: ..." (federal), and per state
    "Key Benefits: ...", "Disability %: ..." and "Resource: ...". Each becomes one tappable card."""
    def value(b, label):
        t = b.get("text", "")
        return t[len(label):].strip() if b.get("t") == "bullet" and t.startswith(label) else None

    out, i = [], 0
    while i < len(blocks):
        b, n1, n2, n3 = (blocks[i + k] if i + k < len(blocks) else {} for k in range(4))
        if b.get("t") == "text" and b["text"].endswith(":") and n1.get("t") == "text" and value(n2, "Link:") and n2.get("links"):
            out.append({"t": "card", "title": b["text"].rstrip(":"), "desc": n1["text"], "badge": "",
                        "url": n2["links"][0]["url"], "cta": ""})
            i += 3
        elif b.get("t") == "h" and value(n1, "Key Benefits:") and value(n2, "Disability %:") and n3.get("links"):
            benefits = value(n1, "Key Benefits:")
            out.append({"t": "card", "title": b["text"], "badge": f"Disability {value(n2, 'Disability %:')}",
                        "desc": f"{benefits}. {n3['links'][0]['text']}", "url": n3["links"][0]["url"], "cta": ""})
            i += 4
        else:
            out.append(b)
            i += 1
    return out


def drop_menu_text(blocks):
    """Text of the website's drop-down menus and A-Z jump bar, which do nothing in the app."""
    return [b for b in blocks if not (b.get("t") == "text" and (
        STATE_CODES.fullmatch(b["text"].strip()) or re.search(r"\bChoose (a state|one)\b.*\b.*", b["text"]) and len(b["text"]) > 200))]


def main(path):
    site = json.load(open(path, encoding="utf-8"))
    site = walk(site)
    for slug, page in site.items():
        blocks = compact_hours([b for b in page["blocks"] if not (b.get("t") == "text" and not b["text"].strip())])
        blocks = drop_web_filters(drop_menu_text(blocks))
        if slug != "terms-and-conditions":  # a legal document stays headings and paragraphs
            blocks = tiles_to_cards(blocks)
        if slug == "veteran-services-by-state":
            blocks = benefit_label_cards(blocks)
        if slug.endswith("-county") or slug.startswith("clark-county"):  # county guides only
            blocks = drop_empty_heading_lists(blocks)
        if slug not in KEEP_HEADINGS:
            blocks = drop_stray_letters(merge_link_sentences(link_descriptions(blocks)))
            blocks = drop_empty_headings(blocks)
        else:  # only clear mid-sentence links, so company names and phone links stay separate
            blocks = merge_link_sentences(blocks, loose=False)
        for b in blocks:  # table rows that share the club's ZIP code go too
            if b.get("t") == "table":
                b["rows"] = [r for r in b["rows"] if "92591" not in json.dumps(r)]
        page["blocks"] = [b for b in blocks if not ADDRESS.search(json.dumps(b, ensure_ascii=False))]
        if page.get("sections"):  # only buttons that still have somewhere to land
            names = {b.get("text") if b["t"] == "h" else b.get("title") or b.get("q") for b in page["blocks"]}
            lost = [s["text"] for s in page["sections"] if s["heading"] not in names]
            if lost:
                print(f"{slug}: no landing spot for section buttons {lost}")
            page["sections"] = [s for s in page["sections"] if s["heading"] in names]
    json.dump(site, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main(sys.argv[1])
