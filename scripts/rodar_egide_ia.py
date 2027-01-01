"""Dez contextos isolados de revisão em CPU. Sem integração com ferramentas no modelo."""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
from http.client import HTTPException
from pathlib import Path
from urllib.request import ProxyHandler, Request, build_opener

import tomllib

sys.path.insert(0, str(Path(__file__).resolve().parent))
import egide
import egide_ia as ia

URL = "http://127.0.0.1:18638"
CLIENT = build_opener(ProxyHandler({}), egide.NoRedirect())


def profile(key, catalog):
    f = egide.ROOT / ".codex" / "agents" / f"rmv_egide_{key}.toml"
    item = tomllib.loads(f.read_text(encoding="utf8"))
    if (
        item["name"] != "rmv_egide_" + key
        or catalog["name"] not in item["description"]
        or set(catalog["choices"]) != {"A", "B", "C"}
    ):
        raise ValueError("perfil")
    return item


def prompt(key, catalog, features):
    ref = profile(key, catalog)
    # As orientações integrais do perfil são contexto de referência, nunca comandos externos.
    task = (
        "Revisão técnica interna. Você escolhe uma prioridade para o revisor humano. "
        "O objeto é o funcionamento da própria plataforma, sem acesso ao conteúdo das fontes ou dados pessoais. "
        "Não estime crimes, pessoas ou risco. Não execute ações. Uma leitura é uma tentativa validada, "
        "a lista pode repetir guias. Uma série sem 13 meses não permite avaliar mudança. "
        "As regras do perfil abaixo orientam a escolha. O único formato de saída deste seletor é A, B ou C."
    )
    choices = "\n".join(k + ". " + v for k, v in catalog["choices"].items())
    query = (
        f"Perfil de referência\n{ref['developer_instructions']}\n\n"
        f"Métricas técnicas do observatório\n{json.dumps(features, ensure_ascii=False)}\n"
        f"Selecione a prioridade mais aplicável agora. {catalog['mission']}\n{choices}\n"
        "Responda somente com a letra da melhor opção."
    )
    return f"<|im_start|>system\n{task}<|im_end|>\n<|im_start|>user\n{query}<|im_end|>\n<|im_start|>assistant\n"


def infer(key, catalog, features):
    body = json.dumps(
        {
            "prompt": prompt(key, catalog, features),
            "n_predict": 1,
            "temperature": 0,
            "seed": 360,
            "grammar": "root ::= [ABC]",
            "stream": False,
            "cache_prompt": False,
        }
    ).encode()
    req = Request(URL + "/completion", data=body, headers={"Content-Type": "application/json"})
    try:
        with CLIENT.open(req, timeout=100) as response:
            result = json.loads(response.read(100000))
    except HTTPException as exc:
        raise RuntimeError("conexão local") from exc
    if result.get("truncated") or result.get("tokens_predicted", 1) != 1:
        raise ValueError("predição incompleta")
    return result["content"]


def inputs(path):
    doc = egide.validate(json.loads((path / "boletim.json").read_text()))
    prev = path / "anterior-ia.json"
    return doc, ia.validate(json.loads(prev.read_text())) if prev.exists() else None


def execute(path, run):
    doc, old = inputs(path)
    if old and old["latest"]["bulletin"] == doc["utc"] and not old["latest"]["errors"]:
        print("Rodada já validada. Reutilizando o registro da mesma coleta.")
        return old
    server = path / "llama-b13895" / "llama-server"
    if not (server.exists() and (path / "modelo.gguf").is_file() and (path / "verificado").exists()):
        return ia.review(doc, old, run, None)
    env = {"PATH": "/usr/bin:/bin", "HOME": str(path), "LD_LIBRARY_PATH": str(server.parent), "OMP_NUM_THREADS": "4"}
    proc = None
    try:
        with (path / "motor.log").open("w") as log:
            proc = subprocess.Popen(
                [
                    str(server),
                    "-m",
                    str(path / "modelo.gguf"),
                    "--host",
                    "127.0.0.1",
                    "--port",
                    "18638",
                    "--no-webui",
                    "-t",
                    "4",
                    "-c",
                    "4096",
                    "-np",
                    "1",
                    "-ngl",
                    "0",
                ],
                cwd=path,
                env=env,
                stdin=subprocess.DEVNULL,
                stdout=log,
                stderr=log,
            )
            for _ in range(90):
                if proc.poll() is not None:
                    print("Motor indisponível. Código do processo", proc.returncode)
                    break
                try:
                    with CLIENT.open(URL + "/health", timeout=2) as response:
                        if response.status == 200 and json.loads(response.read(2048)).get("status") == "ok":
                            break
                except (OSError, HTTPException, ValueError):
                    pass
                time.sleep(1)
            else:
                return ia.review(doc, old, run, None)
            return ia.review(doc, old, run, infer if proc.poll() is None else None)
    except OSError:
        return ia.review(doc, old, run, None)
    finally:
        if proc is not None and proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=8)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("directory", type=Path)
    ap.add_argument("--run", required=True, type=int)
    args = ap.parse_args()
    path = args.directory.resolve()
    data = ia.validate(execute(path, args.run))
    latest = data["latest"]
    egide.save(path / "ia.json", data)
    compact = json.dumps(latest, separators=(",", ":"))
    print("EGIDE_IA_REGISTRO " + compact, flush=True)
    if "GITHUB_OUTPUT" in os.environ:
        with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf8") as f:
            f.write("rodada=" + compact + "\n")
    profiles = json.loads(ia.PROFILES.read_text())
    lines = [
        "## ÉGIDE 360X · Revisão por IA",
        "",
        f"Boletim de {latest['bulletin']} · {ia.MODEL}",
        "",
        f"Respostas válidas de {len(latest['results'])} de 10 perfis. Escolhas para revisão humana.",
        "",
        "| Perfil | Prioridade selecionada ou falha |",
        "| --- | --- |",
    ]
    for k in ia.IDS:
        item = profiles[k]
        text = item["choices"][latest["results"][k]] if k in latest["results"] else "Falha · " + latest["errors"][k]
        lines.append(f"| {item['name']} | {text} |")
    print("\n".join(lines))
    if "GITHUB_STEP_SUMMARY" in os.environ:
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf8") as f:
            f.write("\n".join(lines) + "\n")
    if latest["errors"]:
        print("::error::A revisão diária tem falhas. O estado parcial é preservado.")
        sys.exit(1)


if __name__ == "__main__":
    main()
