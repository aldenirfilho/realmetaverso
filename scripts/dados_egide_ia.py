"""Lê o ramo de dados e grava apenas a seleção editorial validada da mesma rodada."""

from __future__ import annotations

import base64
import json
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import egide
import egide_ia as ia

REPO = "aldenirfilho/realmetaverso"
BRANCH = "dados-egide-360x"
API = f"repos/{REPO}/contents/egide"


def fetch(part=""):
    return json.loads(subprocess.check_output(["gh", "api", f"{API}{part}?ref={BRANCH}"]))


def read(name, cap):
    item = fetch("/" + name)
    if item["encoding"] != "base64" or item["type"] != "file" or not 0 < item["size"] < cap:
        raise ValueError("arquivo de dados inválido")
    return json.loads(base64.b64decode(item["content"])), item["sha"]


def previous():
    if not any(a["name"] == "ia.json" for a in fetch()):
        return None, None
    doc, sha = read("ia.json", 80000)
    return ia.validate(doc), sha


def main():
    action = sys.argv[1]
    if os.environ.get("GITHUB_REPOSITORY") != REPO:
        raise ValueError("repositório")
    old, sha = previous()
    if action == "anterior":
        if old:
            egide.save(Path(sys.argv[2]), old)
        return
    doc = egide.validate(read("boletim.json", 220000)[0])
    if action == "ler":
        directory = Path(sys.argv[2])
        egide.save(directory / "boletim.json", doc)
        if old:
            egide.save(directory / "anterior-ia.json", old)
        return
    if action != "publicar" or os.environ["GITHUB_REF"] != "refs/heads/main":
        raise ValueError("publicação permitida apenas na main")
    last = json.loads(os.environ["RODADA"])
    if last["bulletin"] != doc["utc"]:
        raise ValueError("boletim substituído")
    if old and old["latest"] == last:
        print("Esta revisão já foi gravada.")
        return
    if last["run"] != int(os.environ["GITHUB_RUN_ID"]):
        raise ValueError("execução incompatível")
    output = ia.combine(old, last)
    content = json.dumps(output, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
    payload = {
        "branch": BRANCH,
        "message": "Registra as prioridades diárias da ÉGIDE 360X por IA",
        "content": base64.b64encode(content.encode()).decode(),
    }
    if sha:
        payload["sha"] = sha
    subprocess.run(
        ["gh", "api", "-X", "PUT", API + "/ia.json", "--input", "-", "--silent"],
        input=json.dumps(payload).encode(),
        check=True,
    )
    if read("ia.json", 80000)[0] != output:
        raise ValueError("gravação sem confirmação")
    print("Revisão confirmada", last["bulletin"], len(last["results"]), "/ 10")


if __name__ == "__main__":
    main()
