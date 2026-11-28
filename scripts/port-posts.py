"""One-time port: legacy/blog-*.html -> .tmp/posts/<slug>.json (body blocks + FAQs).

Run: python3 -I scripts/port-posts.py  (legacy/ was removed after the port; restore it with `git checkout 2c647d3 -- legacy` to re-run)
The JSON is reviewed and edited by hand into content/postBodies.ts.
Inline HTML is reduced to <a>, <strong>, <em>.
"""
import html
import json
import os
import re
import sys
from html.parser import HTMLParser

KEEP_INLINE = {"a", "strong", "b", "em", "i"}


class Node:
    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent, self.children = tag, dict(attrs), parent, []

    def cls(self):
        return self.attrs.get("class", "") or ""


VOID = {"br", "img", "input", "meta", "link", "hr", "source"}


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("root", [], None)
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.cur)
        self.cur.children.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_endtag(self, tag):
        n = self.cur
        while n and n.tag != tag:
            n = n.parent
        if n and n.parent:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.children.append(data)


def find(node, pred):
    out = []
    for c in node.children:
        if isinstance(c, Node):
            if pred(c):
                out.append(c)
            out.extend(find(c, pred))
    return out


def inline(node):
    parts = []
    for c in node.children:
        if isinstance(c, str):
            parts.append(html.escape(c, quote=False))
        elif c.tag in ("script", "style", "svg"):
            continue
        elif c.tag == "br":
            parts.append(" ")
        elif c.tag in KEEP_INLINE:
            t = {"b": "strong", "i": "em"}.get(c.tag, c.tag)
            if t == "a":
                parts.append(f'<a href="{html.escape(c.attrs.get("href", ""))}">{inline(c)}</a>')
            else:
                parts.append(f"<{t}>{inline(c)}</{t}>")
        else:
            parts.append(inline(c))
    return re.sub(r"\s+", " ", "".join(parts)).strip()


def text(node):
    return html.unescape(re.sub(r"<[^>]+>", "", inline(node)))


def blocks(body):
    out = []
    for c in body.children:
        if not isinstance(c, Node):
            continue
        cl = c.cls()
        if c.tag == "p":
            out.append({"type": "p", "html": inline(c)})
        elif c.tag in ("h2", "h3"):
            b = {"type": c.tag, "text": text(c)}
            if c.attrs.get("id"):
                b["id"] = c.attrs["id"]
            out.append(b)
        elif c.tag in ("ul", "ol"):
            out.append({"type": c.tag, "items": [inline(li) for li in c.children if isinstance(li, Node) and li.tag == "li"]})
        elif c.tag == "table":
            rows = find(c, lambda n: n.tag == "tr")
            cells = [[inline(td) for td in r.children if isinstance(td, Node) and td.tag in ("td", "th")] for r in rows]
            out.append({"type": "table", "head": cells[0], "rows": cells[1:]})
        elif "callout" in cl:
            title = find(c, lambda n: n.tag in ("h4", "h3"))
            inner = " ".join(inline(p) for p in find(c, lambda n: n.tag in ("p", "li")))
            t = f"<strong>{inline(title[0])}</strong> " if title else ""
            out.append({"type": "callout", "html": (t + inner).strip()})
            for tb in find(c, lambda n: n.tag == "table"):
                rows = find(tb, lambda n: n.tag == "tr")
                cells = [[inline(td) for td in r.children if isinstance(td, Node) and td.tag in ("td", "th")] for r in rows]
                out.append({"type": "table", "head": cells[0], "rows": cells[1:]})
        elif "stat-row" in cl:
            items = []
            for box in find(c, lambda n: "stat-box" in n.cls()):
                num = find(box, lambda n: "num" in n.cls().split())
                lbl = find(box, lambda n: "lbl" in n.cls().split())
                items.append(f"<strong>{inline(num[0]) if num else ''}</strong> {inline(lbl[0]) if lbl else ''}".strip())
            out.append({"type": "ul", "items": items, "_stat": True})
        else:
            out.extend(blocks(c))
    return out


def port(path):
    t = Tree()
    t.feed(open(path, encoding="utf-8").read())
    body = find(t.root, lambda n: "article-body" in n.cls().split())
    faqs = [
        {"q": text(find(i, lambda n: "faq-q" in n.cls())[0]), "a": text(find(i, lambda n: "faq-a" in n.cls())[0])}
        for i in find(t.root, lambda n: "faq-item" in n.cls().split())
    ]
    return {"body": blocks(body[0]) if body else [], "faqs": faqs}


if __name__ == "__main__":
    os.makedirs(".tmp/posts", exist_ok=True)
    for f in sorted(os.listdir("legacy")):
        if f.startswith("blog-") and f.endswith(".html"):
            slug = f[len("blog-") : -len(".html")]
            data = port(os.path.join("legacy", f))
            json.dump(data, open(f".tmp/posts/{slug}.json", "w"), indent=1, ensure_ascii=False)
            print(f"{slug}: {len(data['body'])} blocks, {len(data['faqs'])} faqs", file=sys.stderr)
