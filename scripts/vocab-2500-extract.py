"""Local scan/OCR helpers for the supplied N2 book; OCR is never approved data.

Uses PyMuPDF/Pillow and the installed Windows OCR recognizers, without uploads.
Page arguments always mean 1-based PDF file pages. See docs/vocab-2500/EXTRACTION.md.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

import pymupdf
from PIL import Image, ImageOps

SOURCE_SHA256 = "8911b7f0191faed5595e8aed77ae76c4f62117d3de407abba1662754ad008a94"
SOURCE_TITLE = "はじめての日本語能力試験 N2単語 2500"
CHAPTERS = [
    (1, 131, "人と人との関係"), (132, 267, "暮らし"),
    (268, 384, "家で"), (385, 501, "町"), (502, 632, "学校で"),
    (633, 777, "会社で"), (778, 911, "お気に入り"),
    (912, 1047, "自然・レジャー"), (1048, 1161, "健康のために"),
    (1162, 1326, "ニュース"), (1327, 1434, "様子・イメージ"),
    (1435, 1546, "間違えやすい表現"),
]
# Audited PDF page:first-last source numbers. Repeated scans retain both refs.
VERIFIED_PAGE_RANGES = """
11:1-7 12:8-16 13:17-22 14:23-26 15:27-33 16:34-41
17:42-49 18:50-57 19:58-65 20:66-71 21:72-75 22:76-82
23:83-88 24:89-95 25:96-102 27:103-110 28:103-110 29:111-119
30:120-127 31:128-131 34:132-138 35:139-146 36:147-153 37:147-153
38:154-158 39:159-164 40:165-172 41:173-181 42:182-182 43:183-188
44:189-193 45:194-200 46:201-207 47:208-209 48:210-215 49:216-223
50:224-229 51:230-236 52:237-241 53:242-248 54:249-256 55:257-264
56:265-267 59:268-274 60:275-283 61:284-288 62:289-296 63:297-303
64:304-310 65:311-318 66:319-326 67:327-333 68:334-338 69:339-345
70:346-352 71:353-361 72:362-362 73:363-369 74:363-369 75:370-375
76:376-381 77:382-384 78:382-384 81:385-392 82:393-400 83:401-407
84:408-408 85:409-415 86:416-422 87:423-429 88:430-431 89:432-436
90:437-443 91:444-449 92:450-451 93:452-458 94:459-465 95:466-473
96:474-479 97:480-487 98:488-494 99:495-501 101:502-508 102:509-515
103:516-521 104:522-523 105:524-530 106:531-537 107:538-544 108:545-552
109:553-559 110:560-566 111:567-573 112:574-578 113:579-585 114:586-593
115:594-602 116:603-609 117:610-618 118:619-627 119:628-632 121:633-638
122:639-644 123:645-651 124:652-658 125:659-664 126:665-671 127:665-671
128:672-679 129:680-686 130:687-693 131:694-696 132:697-703 133:704-711
134:712-720 135:721-728 136:729-735 137:736-744 138:745-752 140:753-759
141:760-766 142:767-773 143:774-777 147:778-784 148:785-792 149:793-798
150:799-805 151:806-811 152:812-819 153:820-827 154:828-828 155:829-836
156:837-842 157:843-850 158:851-856 159:857-862 160:863-869 161:870-875
162:876-883 164:884-889 165:890-897 166:898-904 167:905-911 169:912-916
170:917-925 171:926-932 172:933-940 173:941-947 174:948-954 175:955-962
176:963-963 177:964-971 178:972-979 179:980-985 180:986-992 181:993-998
182:999-1004 183:1005-1011 184:1012-1013 185:1014-1019 186:1020-1025 187:1026-1033
188:1034-1041 189:1042-1047 192:1048-1054 193:1048-1054 194:1055-1062 195:1063-1068
196:1069-1075 197:1076-1083 198:1084-1091 200:1092-1097 201:1098-1102 202:1103-1110
203:1111-1113 204:1114-1119 205:1120-1127 206:1128-1134 207:1135-1140 208:1141-1146
209:1147-1154 210:1155-1161 213:1162-1167 214:1168-1173 215:1174-1181 216:1182-1189
217:1190-1194 218:1195-1201 219:1202-1207 220:1208-1214 221:1215-1219 222:1220-1222
223:1223-1227 224:1228-1234 225:1235-1242 226:1243-1250 227:1251-1254 228:1255-1261
229:1262-1269 230:1270-1277 231:1278-1285 232:1286-1290 233:1291-1297 234:1298-1305
235:1306-1312 236:1313-1319 237:1320-1326 241:1327-1331 242:1332-1339 243:1340-1346
244:1347-1354 245:1355-1355 246:1356-1364 247:1365-1371 248:1372-1373 249:1374-1380
250:1381-1387 251:1388-1395 252:1396-1404 253:1405-1413 254:1414-1414 255:1415-1420
256:1415-1420 257:1421-1428 258:1429-1434 261:1435-1440 262:1441-1448 263:1449-1454
264:1455-1462 265:1463-1470 266:1471-1478 267:1479-1483 268:1484-1490 269:1491-1498
270:1499-1504 271:1505-1512 272:1513-1519 273:1520-1520 274:1521-1526 275:1527-1533
276:1534-1540 277:1541-1546
"""


WIN_OCR = r'''
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.SoftwareBitmap, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Globalization.Language, Windows.Globalization, ContentType=WindowsRuntime] | Out-Null
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
} | Select-Object -First 1
function Await($operation, [Type]$type) {
    $task = $asTask.MakeGenericMethod($type).Invoke($null, @($operation))
    $task.GetAwaiter().GetResult()
}
$manifest = Get-Content -LiteralPath $args[0] -Raw -Encoding UTF8 | ConvertFrom-Json
if ($manifest.probe) {
    @{languages=@([Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | ForEach-Object {$_.LanguageTag}); maxImageDimension=[Windows.Media.Ocr.OcrEngine]::MaxImageDimension} | ConvertTo-Json -Compress
    exit
}
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new($manifest.language))
if ($null -eq $engine) {throw "OCR language unavailable: $($manifest.language)"}
foreach ($item in $manifest.images) {
    if ((Test-Path -LiteralPath $item.output) -and -not $manifest.force) {
        $cached = Get-Content -LiteralPath $item.output -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($cached.imageSha256 -eq $item.sha256 -and $cached.language -eq $manifest.language) {continue}
    }
    $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($item.path)) ([Windows.Storage.StorageFile])
    $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    try {
        $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
        $bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
        try {
            $result = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
            $lines = @($result.Lines | ForEach-Object {
                @{text=$_.Text; words=@($_.Words | ForEach-Object {
                    @{text=$_.Text; x=$_.BoundingRect.X; y=$_.BoundingRect.Y; width=$_.BoundingRect.Width; height=$_.BoundingRect.Height}
                })}
            })
            @{language=$manifest.language; image=$item.path; imageSha256=$item.sha256; pdfPage=$item.page; dpi=$manifest.dpi; crop=$manifest.crop; text=$result.Text; lines=$lines} | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $item.output -Encoding UTF8
            Write-Output $item.output
        } finally {$bitmap.Dispose()}
    } finally {$stream.Dispose()}
}
'''


def win_ocr(manifest: dict) -> None:
    with tempfile.TemporaryDirectory(prefix="vocab2500-ocr-") as directory:
        root = Path(directory)
        script = root / "ocr.ps1"
        script.write_text(WIN_OCR, encoding="utf-8-sig")
        job = root / "job.json"
        job.write_text(json.dumps(manifest, ensure_ascii=False), encoding="utf-8")
        subprocess.run(["powershell.exe", "-NoProfile", "-NonInteractive", "-ExecutionPolicy",
                        "Bypass", "-File", str(script), str(job)], check=True)


def pages(spec: str, total: int) -> list[int]:
    selected = set()
    for part in spec.split(","):
        ends = part.split("-")
        if len(ends) > 2:
            raise ValueError(f"Invalid PDF page range: {part}")
        start = int(ends[0])
        end = int(ends[-1])
        if not 1 <= start <= end <= total:
            raise ValueError(f"Invalid PDF page range: {part}; PDF has {total} pages")
        selected.update(range(start, end + 1))
    return sorted(selected)


def render(pdf: Path, selected: str, out: Path, dpi: int, crop: list[float] | None,
           gray: bool = False) -> list[Path]:
    if dpi <= 0:
        raise ValueError("dpi must be positive")
    out.mkdir(parents=True, exist_ok=True)
    paths = []
    with pymupdf.open(pdf) as doc:
        for number in pages(selected, len(doc)):
            target = out / f"p{number:03}.png"
            pix = doc[number - 1].get_pixmap(dpi=dpi, clip=pymupdf.Rect(crop) if crop else None)
            pix.save(target)
            if gray:
                with Image.open(target) as im:
                    ImageOps.grayscale(im).save(target)
            paths.append(target.resolve())
    return paths


def verified_slots() -> dict[int, list[int]]:
    slots: dict[int, list[int]] = {}
    for row in VERIFIED_PAGE_RANGES.split():
        page, numbers = row.split(":")
        start, end = map(int, numbers.split("-"))
        for number in range(start, end + 1):
            slots.setdefault(number, []).append(int(page))
    if sorted(slots) != list(range(1, 1547)):
        raise ValueError("Verified mapping does not cover the numbered source sequence")
    return slots


def source_hash(pdf: Path) -> str:
    with pdf.open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()


def validate_index(path: Path, pdf: Path | None) -> None:
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    entries = data["entries"]
    def require(condition: bool, message: str) -> None:
        if not condition:
            raise ValueError(message)
    require(data["sourceTitle"] == SOURCE_TITLE, "Unexpected source title")
    require(data["expectedEntryCount"] == 2500, "Unexpected title/plan expectation")
    require(data["actualEntryCount"] == len(entries) == 1546, "Expected 1546 primary slots")
    require(data["pdfPageCount"] == 314, "Expected 314 PDF pages")
    slots = verified_slots()
    numbers = []
    for i, entry in enumerate(entries, 1):
        require(entry["id"] == f"v{i:04}", f"Non-sequential ID at slot {i}")
        require(entry["sourceNumber"] == str(i), f"Incorrect source number at slot {i}")
        chapter = next(title for start, end, title in CHAPTERS if start <= i <= end)
        require(entry["chapter"] == chapter, f"Incorrect chapter at slot {i}")
        refs = entry["pdfPages"]
        require(refs == slots[i], f"Incorrect source pages at slot {i}: {refs}")
        require(all(type(p) is int for p in refs), f"Non-integer pages at slot {i}")
        numbers.append(refs[0])
    if pdf:
        with pymupdf.open(pdf) as doc:
            require(len(doc) == data["pdfPageCount"], "PDF page count differs")
        require(source_hash(pdf) == SOURCE_SHA256, "PDF differs from the audited source")
    print(json.dumps({"valid": True, "entries": len(entries),
                      "firstPage": numbers[0], "lastPage": numbers[-1]}))


def inventory(pdf: Path, out: Path) -> None:
    if source_hash(pdf) != SOURCE_SHA256:
        raise ValueError("PDF differs from the audited source. Do not reuse this page map.")
    slots = verified_slots()
    entries = []
    for number, refs in sorted(slots.items()):
        chapter = next(title for start, end, title in CHAPTERS if start <= number <= end)
        entries.append({"id": f"v{number:04}", "sourceNumber": str(number),
                        "chapter": chapter, "pdfPages": refs})
    with pymupdf.open(pdf) as doc:
        page_count = len(doc)
    data = {"sourceTitle": SOURCE_TITLE, "pdfPageCount": page_count,
            "expectedEntryCount": 2500, "actualEntryCount": len(entries),
            "countDiscrepancyResolution": (
                "The source has 1,546 numbered primary entries, confirmed by the chapter inventories "
                "and continuous source numbers 1–1546 ending on PDF page 277. The title's 2500 includes "
                "supplementary synonyms, antonyms, and related words; supplementary panels and kana-index "
                "repetitions are outside the primary-entry scope. See EXTRACTION.md. All six batches "
                "follow the revised 258/258/258/258/258/256-entry ranges."),
            "entries": entries}
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    validate_index(out, pdf)


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("probe", help="List installed Windows OCR recognizers")
    info = commands.add_parser("info", help="Inspect PDF metadata and native-text availability")
    info.add_argument("pdf", type=Path)
    inv = commands.add_parser("inventory", help="Reproduce the hand-audited index for this exact PDF")
    inv.add_argument("pdf", type=Path)
    inv.add_argument("--out", required=True, type=Path)
    for name in ("render", "ocr"):
        cmd = commands.add_parser(name)
        cmd.add_argument("pdf", type=Path)
        cmd.add_argument("--pages", required=True, help="1-based file pages, e.g. 11-14,16")
        cmd.add_argument("--out", required=True, type=Path, help="Use a temporary/cache directory")
        cmd.add_argument("--dpi", type=int, default=144)
        cmd.add_argument("--crop", type=float, nargs=4, metavar=("X0", "Y0", "X1", "Y1"),
                         help="Optional PDF point coordinates; OCR coordinates are crop-local pixels")
        cmd.add_argument("--gray", action="store_true")
        if name == "ocr":
            cmd.add_argument("--language", default="ja", help="Installed tag: ja or en-US")
            cmd.add_argument("--force", action="store_true")
    check = commands.add_parser("validate-index")
    check.add_argument("index", type=Path)
    check.add_argument("--pdf", type=Path)
    args = parser.parse_args()
    if args.command == "probe":
        win_ocr({"probe": True})
    elif args.command == "inventory":
        inventory(args.pdf, args.out)
    elif args.command == "info":
        with pymupdf.open(args.pdf) as doc:
            print(json.dumps({"pdf": str(args.pdf.resolve()), "pdfPageCount": len(doc),
                              "sha256": source_hash(args.pdf),
                              "metadata": doc.metadata,
                              "pagesWithNativeText": [p.number + 1 for p in doc if p.get_text().strip()]},
                             ensure_ascii=False, indent=2))
    elif args.command == "validate-index":
        validate_index(args.index, args.pdf)
    else:
        paths = render(args.pdf, args.pages, args.out, args.dpi, args.crop, args.gray)
        if args.command == "ocr":
            win_ocr({"language": args.language, "force": args.force, "dpi": args.dpi, "crop": args.crop,
                     "images": [{"path": str(p), "output": str(p.with_suffix(f'.{args.language}.json')),
                                 "page": int(p.stem[1:]), "sha256": hashlib.sha256(p.read_bytes()).hexdigest()}
                                for p in paths]})
        else:
            print("\n".join(map(str, paths)))


if __name__ == "__main__":
    main()
