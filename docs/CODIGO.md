# 🧩 O código do Códice Vivo

O site continua **estático** (HTML, CSS e JavaScript na branch `main`, publicado pelo GitHub Pages). Por baixo dele agora existe um núcleo de código em várias linguagens, que **não muda nenhuma página**: ele guarda os dados do cânone num formato aberto, refaz as contas do site e confere o site antes de cada publicação.

> Obra de ficção, filosofia e worldbuilding. As normas valem apenas dentro do Realmetaverso.

## 🗺️ Mapa

| Pasta | Linguagem | Para que serve |
|---|---|---|
| `dados/` | JSON + JSON Schema | Fonte única dos dados do cânone (por ora: os 8 Espectros, signos e fases da Lua do Art. 1º-A do Ato nº 66) |
| `src/realmetaverso/` | Python | Pacote `realmetaverso`: Calculadora da Cor, registro do Diário Oficial, verificador do site, linha de comando |
| `tests/` | Python (pytest) + JavaScript | Testes, e os 200 casos de referência tirados da calculadora que está no ar |
| `ts/` | TypeScript | Os mesmos tipos e a mesma calculadora, tipados, para uso no navegador ou no Node |
| `.github/workflows/codigo.yml` | GitHub Actions (YAML) | Roda tudo a cada push e pull request; não publica nada |
| `scripts/build_english.py` | Python | Já existia: gera a edição inglesa em `en/` |

## 🚀 Usar

```bash
pip install -e ".[dev]"

realmetaverso cor 1990-05-17 --hora 14:30 --nome "Maria da Silva"   # Cor de Nascimento e Anjo
realmetaverso numeracao proximo                                     # próximo Diário/Ato livre
realmetaverso numeracao reservar --titulo "Do …" --onde "pasta/"    # reserva (depois: commit + push NA HORA)
realmetaverso verificar                                             # numeração, sitemap, sw.js, links internos
pytest -q

cd ts && npm ci && npm test                                         # TypeScript
node tests/paridade/calculadora_do_site.mjs tests/casos_cor.json    # a calculadora do site bate com os casos?
```

## ⚖️ A regra de ouro: três linguagens, uma resposta

A Calculadora da Cor existe em **JavaScript (no site)**, **Python** e **TypeScript**. Os três precisam dar a mesma resposta nos 200 casos de `tests/casos_cor.json` (incluindo 70 empates e o eclipse de Sobral, 29/05/1919, que cai na Lua Nova, como todo eclipse do Sol). Se alguém mudar a regra no site, o teste de paridade acusa, e Python e TypeScript são acertados juntos. Para regerar os casos depois de uma mudança aprovada:

```bash
node tests/paridade/calculadora_do_site.mjs tests/casos_cor.json --gerar
```

## 🛡️ Cuidados (valem para pessoas e IAs)

- **Puxe antes de tudo** (`git pull`): mais de uma conversa publica neste repositório.
- O verificador **não regenera páginas**: só lê. Nada aqui sobrescreve o HTML editado à mão.
- Mudou alguma página do site? Troque `VERSAO` em `sw.js`. Mudou só código desta pasta? Não precisa.
- Nada de dados pessoais do autor nem avaliações de empresas ou instituições reais nos dados.
- A calculadora é grátis e roda no aparelho; quem cobrar por ela está aplicando golpe (Art. 17).

## 🔭 Próximos módulos

1. Levar os geradores das páginas de Ato (`anjo/`, `querubins/`, `meio-consciente/`, `ciclo/` …) para `geradores/`, com caminhos relativos e os textos em `dados/`.
2. Pôr em `dados/` as 13 Faixas, as Castas e Ordens dos Querubins e o registro das Pranchas da galeria.
3. Usar o pacote TypeScript na página `cor/` no lugar do script embutido.
4. Gerar `sitemap.xml` a partir de `numeracao.json`.
