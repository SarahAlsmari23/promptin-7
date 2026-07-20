import sys
from pathlib import Path

pdf = Path(
    r"C:\Users\bbbtd\.cursor\projects\c-Users-bbbtd-OneDrive-Desktop-promptin\attachments\5c64dc34-4295-4172-a338-4f1af56c7715\PrometIn.pdf"
)
out = Path(r"c:\Users\bbbtd\OneDrive\Desktop\promptin\docs\_prometin_extract.txt")

errors = []
text = None
for mod in ["pypdf", "PyPDF2", "pdfminer.high_level", "fitz"]:
    try:
        if mod == "pypdf":
            from pypdf import PdfReader

            reader = PdfReader(str(pdf))
            text = "\n\n".join((p.extract_text() or "") for p in reader.pages)
            print(f"OK via {mod}, pages={len(reader.pages)}, chars={len(text)}")
        elif mod == "PyPDF2":
            from PyPDF2 import PdfReader

            reader = PdfReader(str(pdf))
            text = "\n\n".join((p.extract_text() or "") for p in reader.pages)
            print(f"OK via {mod}, pages={len(reader.pages)}, chars={len(text)}")
        elif mod == "pdfminer.high_level":
            from pdfminer.high_level import extract_text

            text = extract_text(str(pdf))
            print(f"OK via {mod}, chars={len(text or '')}")
        elif mod == "fitz":
            import fitz

            doc = fitz.open(str(pdf))
            text = "\n\n".join(page.get_text() for page in doc)
            print(f"OK via {mod}, pages={doc.page_count}, chars={len(text)}")
        break
    except Exception as e:
        errors.append(f"{mod}: {type(e).__name__}: {e}")

if text is None:
    print("FAILED")
    for e in errors:
        print(e)
    sys.exit(1)

out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(text, encoding="utf-8")
print(f"Wrote {out}")
print("--- PREVIEW ---")
print(text[:4000])
