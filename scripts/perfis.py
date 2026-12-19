"""Valida os TOMLs exportados e monta ou confere a distribuição pública."""
import argparse
from pathlib import Path
import re
import tomllib
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]


def arquivos(pasta, rodada):
    conteudo = {
        "CONSELHO.md": (ROOT / "docs/CONSELHO.md").read_bytes(),
        "CONTRAPROVAS.md": (ROOT / "docs/CONTRAPROVAS.md").read_bytes(),
        "RODADA.md": rodada.read_bytes(),
    }
    lista = sorted(pasta.glob("*.toml"))
    esperado = re.search(rb"(\d+) perfis verificados", conteudo["RODADA.md"])
    if not lista or not esperado or int(esperado[1]) != len(lista):
        raise ValueError("O número de perfis difere do relatório. Exporte em pasta vazia.")
    for arquivo in lista:
        bruto = arquivo.read_bytes()
        perfil = tomllib.loads(bruto.decode("utf-8"))
        if (
            set(perfil) != {"name", "description", "developer_instructions"}
            or not all(type(x) is str and x.strip() for x in perfil.values())
            or perfil["name"] != arquivo.stem
            or not re.fullmatch(r"rmv_[a-z0-9_]+", arquivo.stem)
        ):
            raise ValueError(f"Perfil inválido em {arquivo}")
        conteudo["perfis/" + arquivo.name] = bruto
    return conteudo


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pasta", type=Path)
    parser.add_argument("rodada", type=Path)
    parser.add_argument("--gravar", action="store_true")
    args = parser.parse_args()
    destino = ROOT / "agentes/perfis.zip"
    itens = arquivos(args.pasta, args.rodada)
    if args.gravar:
        with ZipFile(destino, "w") as pacote:
            for nome, dados in itens.items():
                pacote.writestr(ZipInfo(nome), dados, compress_type=ZIP_DEFLATED)
    with ZipFile(destino) as pacote:
        if sorted(pacote.namelist()) != sorted(itens):
            raise ValueError("A lista do ZIP mudou. Regenere com --gravar.")
        for nome, dados in itens.items():
            if pacote.read(nome) != dados:
                raise ValueError(f"Versão desatualizada de {nome}. Regenere com --gravar.")
    print(f"{len(itens) - 3} perfis e três documentos conferidos no ZIP público.")


if __name__ == "__main__":
    main()
