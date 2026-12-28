"""Extract the Benefits Finder database from the website into assets/content/benefits.json.

The website's veteran-benefits-finder page holds a gzip + base64 <script id="mpdata">.
Inside the decoded HTML is `const DB = {...}`. The app keeps items (without the unused
scope and src fields), states, contacts and asOf. Prints the item count: update
Org.benefitCount in lib/app/org.dart to match (a test checks).

Usage: python3 -I benefits_data.py <veteran-benefits-finder.html> <out.json>
"""
import base64
import gzip
import json
import sys

from bs4 import BeautifulSoup


def matching_brace(s, j):
    depth, k, in_str, esc = 0, j, False, False
    while True:
        ch = s[k]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
        elif ch == '"':
            in_str = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return k
        k += 1


def main():
    soup = BeautifulSoup(open(sys.argv[1], encoding="utf-8"), "html.parser")
    data = soup.find("script", id="mpdata")
    if not data or not data.string:
        raise SystemExit("benefits_data: mpdata script not found")
    html = gzip.decompress(base64.b64decode(data.string.strip())).decode("utf-8")
    i = html.index("const DB")
    j = html.index("{", i)
    db = json.loads(html[j:matching_brace(html, j) + 1])
    items = [{k: v for k, v in it.items() if k not in ("scope", "src")} for it in db["items"]]
    out = {"items": items, "states": db["states"], "contacts": db["contacts"], "asOf": db["asOf"]}
    json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, separators=(",", ":"))
    print(f"benefits_data: {len(items)} programs, {len(db['states'])} state guides, checked {db['asOf'].get('checked')}")


if __name__ == "__main__":
    main()
