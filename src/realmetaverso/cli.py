"""Linha de comando: ``python -m realmetaverso <comando>``."""

from __future__ import annotations

import argparse
import json
import sys
from dataclasses import asdict
from datetime import date, time

from . import __version__, cor, numeracao, site


def _cmd_cor(a: argparse.Namespace) -> int:
    r = cor.calcular(
        date.fromisoformat(a.data),
        time.fromisoformat(a.hora) if a.hora else None,
        a.nome or "",
        a.fuso,
    )
    if a.json:
        print(json.dumps(asdict(r), ensure_ascii=False, indent=2))
        return 0
    for f in r.frequencias:
        print(f"  {f.nome:<6} {f.leitura:<22} {f.cor}")
    print(f"\nCor de Nascimento: {r.cor_de_nascimento}  ·  Anjo da Guarda: {r.anjo}")
    if r.segundo_tom:
        print(f"Segundo tom: {r.segundo_tom}")
    if r.empate:
        print(f"Houve empate, decidido por: {r.desempate}")
    for aviso in r.avisos:
        print(aviso)
    print("\nFicção: a cor é influência, não destino (Art. 1º-A, VIII). É grátis; quem cobrar é golpe (Art. 17).")
    return 0


def _cmd_numeracao(a: argparse.Namespace) -> int:
    reg = numeracao.ler()
    if a.acao == "proximo":
        ed, ato = numeracao.proximo(reg)
        print(f"Próximo livre: Diário Oficial nº {ed} · Ato nº {ato}")
        return 0
    if a.acao == "reservar":
        if not a.titulo or not a.onde:
            print("informe --titulo e --onde", file=sys.stderr)
            return 2
        e = numeracao.reservar(a.titulo, a.onde)
        print(f"Reservado: Diário Oficial nº {e.edicao} · Ato nº {e.atos[0]} — faça commit e push AGORA.")
        return 0
    erros = numeracao.problemas(reg)
    for e in erros:
        print("✗", e)
    print("✓ numeração em ordem" if not erros else f"{len(erros)} problema(s)")
    return 1 if erros else 0


def _cmd_verificar(a: argparse.Namespace) -> int:
    r = site.verificar_tudo(links=not a.sem_links)
    for e in r.erros:
        print("✗", e)
    for w in r.avisos[: a.max_avisos]:
        print("!", w)
    if len(r.avisos) > a.max_avisos:
        print(f"! … e mais {len(r.avisos) - a.max_avisos} aviso(s)")
    print(
        f"\n{r.paginas} páginas, {r.links} links internos, {len(r.erros)} erro(s), {len(r.avisos)} aviso(s)."
        f" sw.js VERSAO = {site.versao_do_sw()}"
    )
    return 0 if r.ok and not (a.estrito and r.avisos) else 1


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="realmetaverso", description="Ferramentas do Códice Vivo do Realmetaverso")
    p.add_argument("--version", action="version", version=__version__)
    sub = p.add_subparsers(dest="comando", required=True)

    c = sub.add_parser("cor", help="Calculadora da Cor de Nascimento (Ato nº 66, Art. 1º-A)")
    c.add_argument("data", help="AAAA-MM-DD")
    c.add_argument("--hora", help="HH:MM, hora local")
    c.add_argument("--nome", help="nome completo")
    c.add_argument("--fuso", type=float, default=-3, help="fuso do local de nascimento (padrão −3)")
    c.add_argument("--json", action="store_true")
    c.set_defaults(func=_cmd_cor)

    n = sub.add_parser("numeracao", help="Registro do Diário Oficial (NUMERACAO.md)")
    n.add_argument("acao", choices=["conferir", "proximo", "reservar"], nargs="?", default="conferir")
    n.add_argument("--titulo")
    n.add_argument("--onde")
    n.set_defaults(func=_cmd_numeracao)

    v = sub.add_parser("verificar", help="Confere numeração, sitemap, sw.js e links internos")
    v.add_argument("--sem-links", action="store_true")
    v.add_argument("--estrito", action="store_true", help="avisos também reprovam")
    v.add_argument("--max-avisos", type=int, default=40)
    v.set_defaults(func=_cmd_verificar)

    a = p.parse_args(argv)
    return a.func(a)
