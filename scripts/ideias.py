"""Extrai agentes de leitura de dados versionados, sem executar JavaScript do site."""
import argparse
import ast
from html import unescape
import json
from pathlib import Path
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "agentes/dados/ideias.json"


def ler(path):
    return (ROOT / path).read_text(encoding="utf-8")


def limpar(texto):
    return " ".join(unescape(re.sub(r"<[^>]+>", " ", texto)).split())


def slug(texto):
    base = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", base).strip("-")


def extrair_essencias(inserir):
    """Lê apenas o atlas público. As fichas pessoais do Forjador não entram no índice."""
    html = ler("essencias/index.html")
    secoes = dict(re.findall(r'<section id="([^"]+)"[^>]*>(.*?)</section>', html, re.S))

    def perfil(chave, nome, base, ancora):
        if html.count(f'id="{ancora}"') != 1:
            raise ValueError(f"Âncora ausente ou repetida em Essências: {ancora}")
        inserir("Essências", chave, nome, base, "essencias/#" + ancora)

    def itens(secao, padrao, total):
        encontrados = re.findall(padrao, secoes[secao], re.S)
        if len(encontrados) != total:
            raise ValueError(f"Revise Essências em #{secao}. Esperados {total} itens, encontrados {len(encontrados)}.")
        return encontrados

    perguntas = {
        "visao-geral": "Como um personagem pode cultivar uma virtude sem adotar símbolos nem receber um rótulo?",
        "constelacoes": "Escolha duas paisagens do atlas e imagine como a mesma personagem poderia agir de modo diferente em cada uma.",
        "caminhos": "Compare um caminho e uma chave narrativa. Como dar a ambos a mesma liberdade de escolha, inclusive sem usar uma data?",
        "trilhas": "Mostre como atravessar duas trilhas sem alterar as Sete Escolas e as dez faculdades do Ato 97.",
        "casas": "Que missão poderia passar de uma Casa da Existência a outra sem conceder um cargo a ninguém?",
        "gerador": "Crie uma ficha fictícia sem nome civil, data ou símbolos. O que o personagem decide manter, trocar ou apagar?",
        "codice": "Escolha dois compromissos locais da v0.3 e explique como protegem uma recusa. A edição é um complemento literário, sem força de Ato.",
        "travessia": "Que pequena obra permitiria ao personagem rever a própria escolha, mesmo que recuse o juramento opcional?",
        "historias": "Como as facções poderiam restaurar o acesso à biblioteca sem exigir de ninguém um signo ou um número?",
        "fontes": "Compare a proposta histórica v0.2 e a edição editorial v0.3 com o artigo 12 dos Sete Livros. Que pontos seguem sem ratificação?",
    }
    for secao, pergunta in perguntas.items():
        titulo = itens(secao, r"<h2>(.*?)</h2>", 1)[0]
        perfil(secao, "Astrolábio · " + titulo, pergunta, secao)

    # Só constelações e artigos E1–E8 têm âncoras individuais nesta edição.
    for ancora, corpo in itens("constelacoes", r'<details class="constellation" id="([^"]+)">(.*?)</details>', 12):
        signo = re.search(r'<span class="eyebrow">(.*?)</span>', corpo, re.S)[1]
        territorio = re.search(r'<strong>(.*?)</strong>', corpo, re.S)[1]
        missao = re.search(r'<strong>Missão possível:</strong>\s*(.*?)</p>', corpo, re.S)[1]
        perfil(ancora, f"Constelação · {signo} · {territorio}", "Missão literária opcional — " + missao, ancora)

    for n, nome, tema in itens("caminhos", r'Caminho (\d+):\s*</span>(.*?)</h3>\s*<p>(.*?)</p>', 12):
        tipo = "Chave narrativa" if n in {"11", "22", "33"} else "Caminho"
        perfil("caminho-" + n, f"{tipo} {n} · {nome}", "Tema de livre escolha — " + tema, "caminhos")

    for trilha, missao, escola in itens("trilhas", r'<article class="track">\s*<h3>(.*?)</h3>\s*<p>(.*?)</p>\s*<p[^>]*>[^<]*<strong>(.*?)</strong>', 6):
        perfil("trilha-" + trilha, "Trilha · " + trilha, f"{missao} Referência na narrativa — {escola}.", "trilhas")

    for numero, casa, dominio, missao in itens("casas", r'<th scope="row">([IVX]+) · (.*?)</th>\s*<td>(.*?)</td>\s*<td>(.*?)</td>', 12):
        perfil("casa-" + numero, f"Casa da Existência {numero} · {casa}", f"{dominio} · {missao}", "casas")

    for artigo, titulo, texto in itens("codice", r'<article id="(e\d+)">\s*<span[^>]*>E\d+</span>\s*<h3>(.*?)</h3>\s*<p>(.*?)</p>', 8):
        perfil(artigo, f"Compromisso local {artigo.upper()} · {titulo}", texto, artigo)

    for etapa, texto in itens("travessia", r'<li>\s*<strong>(.*?)</strong>\s*<p>(.*?)</p>', 4):
        perfil("travessia-" + etapa, "Travessia · " + etapa, texto, "travessia")

    for faccao, texto in itens("historias", r'<article class="note">\s*<h3>(.*?)</h3>\s*<p>(.*?)</p>', 2):
        perfil("faccao-" + faccao, "Facção fictícia · " + faccao, texto, "historias")
    titulo, texto = itens("historias", r'<summary>Missão literária: (.*?)</summary>\s*<div[^>]*>\s*<p>(.*?)</p>', 1)[0]
    perfil("biblioteca", "Missão literária · " + titulo, texto, "historias")


def extrair():
    agentes = []

    def inserir(familia, chave, nome, base, fonte):
        agentes.append(dict(id=slug(f"{familia}-{chave}"), grupo=familia, nome=limpar(nome),
                            base=limpar(base), fonte=fonte))

    for match in re.finditer(r'<tr id="ato-(\d+)".*?</tr>', ler("atos/index.html"), re.S):
        n, row = match[1], match[0]
        title = re.search(r'<b>(.*?)</b>', row, re.S)[1]
        base = re.search(r'<div class="sub">(.*?)</div>', row, re.S)[1]
        inserir("Atos", n, f"Ato {n} · {title}", base, f"atos/#ato-{n}")

    app = json.loads(ler("estudo/dados/codice.js").split("window.CODICE=", 1)[1].strip().removesuffix(";"))
    d, pz = app["D"], app["PZ"]
    for key, _, title, description in d["sec"]:
        inserir("Códice", key, title, description, "codice/#" + key)
    for key, title, description in [
        ("panorama", "Panorama", "Confira a relação entre os livros, as normas e o ponto de entrada de um novo leitor."),
        ("mesa", "Mesa das Mensagens", "Diferencie o texto de reflexão, a data de publicação e a evidência necessária para afirmar um efeito."),
        ("manifesto", "Manifesto", "Procure uma escolha de convivência que respeite a liberdade de consciência e a fé do autor."),
        ("essencias", "Astrolábio das Essências", "Distinga a proposta histórica da v0.3 literária e preserve a opção de participar sem escolher símbolos."),
        ("estante", "Estante do leitor", "Teste se um leitor consegue guardar, recuperar e retirar uma referência sem perder outras anotações."),
    ]:
        inserir("Códice", key, title, description, "codice/#" + key)
    for book in d["books"]:
        n = book["n"]
        inserir("Livros", n, f"Livro {n} · {book['t']}", book["lead"], f"codice/#codice--livro-{n}")
        for attr, data, label, group in [("ch", "cmb", "art", "Magia Branca"), ("rt", "rt", "rt", "Tribunal")]:
            for cap, first, last in book.get(attr, []):
                for num in range(first, last + 1):
                    over = d[label + "Over"].get(str(num))
                    value = over["novo"] if over else pz[data][str(num)]
                    if label == "art" and num == 104:
                        value += " " + " ".join(d["art104"])
                    inserir(group, num, f"{group} · Art. {num} · Livro {n}", value, f"codice/#codice--{label}-{num}")
    for inc in pz["incisos"]:
        n = inc["n"]
        inserir("Incisos", n, f"Inciso {n} · {'Da Talha de Ofício' if n == 'XI' else inc['title']}", inc["text"], f"codice/#incisos--inc-{n}")
    for n, t, start, end, *_ in d["eixos"]:
        inserir("Eixos", n, f"Eixo {n} · {t}", f"Axiomas {start} a {end}.", "codice/#axiomas--eixo-" + n)
    for a in pz["ax60"] + [dict(n=n, t=t, x=x) for n, _, t, x, *_ in d["axNovos"]]:
        n = a["n"]
        inserir("Axiomas", n, f"Axioma {n} · {a['t']}", a["x"], f"codice/#axiomas--ax-{n}")
    for i, x in enumerate(d["axJuizo"], 1):
        inserir("Juízo", i, f"Juízo · Princípio {i}", x, "codice/#axiomas--ax-juizo")
    leis = json.loads(ler("legislacao-da-magia/projeto.json"))
    registros = {a["numero"]: a for a in leis["axiomas"]}
    if len(registros) != len(leis["axiomas"]) or set(registros) != {a["n"] for a in pz["amb"]}:
        raise ValueError("Catálogos de autoria divergentes")
    for modulo in leis["modulos"]:
        inserir("Legislação", modulo["nome"], modulo["nome"], modulo["situacao"],
                modulo["url"].removeprefix("https://aldenirfilho.github.io/realmetaverso/"))
    for i, pendente in enumerate(leis["pendencias_preservadas"], 1):
        inserir("Legislação", f"pendencia-{i}", f"Em aberto · {pendente}",
                "Consulte a proposta e verifique o que ainda depende de decisão ou de redação.",
                "legislacao-da-magia/#continuidade")
    for a in pz["amb"]:
        registro = registros[a["n"]]
        if (a["t"], a["l"], a["xp"]) != (registro["titulo_na_fonte"], registro["livro_ou_origem"], registro["xp"]):
            raise ValueError(f"Divergência no número de autoria {a['n']}")
        inserir("Autoria", a["n"], f"Autoria {a['n']} · {a['t']}", ("Livros " if " e " in a["l"] else "Livro " if not a["l"].startswith("Apostila") else "") + a["l"] + ". " + registro["nota_de_vigencia"],
                "codice/#axiomas--ax-amb")
    for n, t, value in d["arcana"]:
        inserir("Carta Arcana", n, f"{n} · {t}", value, "codice/#sociedade--soc-constituicao")
    for n, t, value, *_ in d["eras"]:
        inserir("Eras", n, f"Era {n} · {t}", value, "codice/#genese--gen-eras")
    for _, t, _, _, lema in d["casas"]:
        inserir("Casas", t, f"Casa · {t}", lema, "codice/#sociedade--soc-casas")
    for p in d["pol"]:
        inserir("Debates", p["id"], p["t"], p["a"] + " " + p["f"], "codice/#polemicas--" + p["id"])
    for i, (tema, texto, *estado) in enumerate(d["pend"], 1):
        inserir("Revisão", i, f"Revisão {i} · {tema}", " — ".join([texto, *estado]), "codice/#revisao--rev-pendencias")
    for nome, definicao in d["glos"]:
        inserir("Glossário", nome, nome, definicao, "codice/#glossario--termo-" + slug(nome))

    guildas = json.loads(ler("guildas/index.html").split('id="dados">')[1].split("</script>")[0])
    for chave, (_, oficio, funcao) in guildas["oficios"].items():
        inserir("Ofícios", chave, oficio, funcao, "guildas/#oficios")
    for g in guildas["emp"]:
        oficio = guildas["oficios"][g["oficio"]]
        inserir("Guildas", g["id"], "Ficha · " + g["nome"], f"{g['setor']}. {oficio[1]}. {oficio[2]}",
                "guildas/#ficha-" + g["id"])
    app360 = ler("codice-360x/index.html")

    def lista(nome):
        return ast.literal_eval(re.search("const " + nome + r"=(\[.*?\]);", app360, re.S)[1])

    for key, titulo, desc in lista("ABAS"):
        inserir("Módulos", key, titulo, desc, "codice-360x/#" + key)
    for codigo, _, nome, _ in lista("TEMAS"):
        inserir("Temas", codigo, codigo + " · " + nome, "Tema do Mapa das Provas · " + nome, "codice-360x/#mundo")
    for i, (nome, dueto, ideia, ponte) in enumerate(lista("PROVAS"), 1):
        inserir("Provas", i, nome, ". ".join([dueto, ideia, ponte]), "codice-360x/#mundo")
    for i, (_, nome, *cenario) in enumerate(lista("MUNDOS"), 1):
        inserir("Mundos", i, nome, ". ".join(t.rstrip(".") for t in cenario), "codice-360x/#mundo")
    extrair_essencias(inserir)
    return agentes


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Regerar o índice local a partir da edição atual")
    args = parser.parse_args()
    rows = extrair()
    ids = [row["id"] for row in rows]
    if len(ids) != len(set(ids)):
        raise ValueError(f"Identificadores repetidos: {set(i for i in ids if ids.count(i) > 1)}")
    if not all(all(row.values()) for row in rows):
        raise ValueError([row["id"] for row in rows if not all(row.values())])
    data = json.dumps(rows, ensure_ascii=False, separators=(",", ": "), indent=1) + "\n"
    if args.write:
        OUTPUT.write_text(data, encoding="utf-8")
    elif OUTPUT.read_text(encoding="utf-8") != data:
        raise SystemExit("O acervo mudou. Revise a edição e rode python3 scripts/ideias.py --write.")
    print(len(rows), "agentes de leitura com fonte no acervo.")
