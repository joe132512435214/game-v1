"""Join the exact Ore & Order archive parts, verify and write a local ZIP."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
ROOT = Path(__file__).resolve().parent
PARTS = ROOT / "build"
DESTINATION = ROOT / "Ore-and-Order-Current-Development-CAuZF76q.zip"
EXPECTED = "d3a092356606bf01f6e8368b9eb721ac1b3ceab841256a8206594730aa3fe62e"
names = [PARTS / f"Ore-and-Order-Development.zip.part{i:02d}" for i in range(1, 15)]
payload = b"".join(part.read_bytes() for part in names)
if sha256(payload).hexdigest() != EXPECTED:
    raise SystemExit("Snapshot checksum does not match. Check all 14 parts are present and intact.")
with DESTINATION.open("xb") as result:
    result.write(payload)
with ZipFile(DESTINATION) as archive:
    corrupt = archive.testzip()
    if corrupt:
        raise SystemExit(f"Corrupt file in snapshot: {corrupt}")
print(f"Verified {DESTINATION.name}. Extract it and open README-first.txt.")
