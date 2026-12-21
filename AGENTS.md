# Regras para agentes de IA neste repositório

Este site é publicado automaticamente pelo GitHub Pages a cada commit na `main`.
Tudo o que entra na `main` vai ao ar em poucos minutos, sem revisão.
Por isso, estas regras valem para qualquer agente (Codex/ChatGPT, Claude ou outro).

## 1. Nunca grave direto na `main`

- Crie uma branch nova para cada tarefa (ex.: `gpt/nome-da-tarefa`).
- Faça os commits nessa branch e abra um **pull request** para a `main`.
- Não faça merge do seu próprio PR. Quem aprova e faz o merge é o autor,
  Aldenir Rocha (`aldenirfilho`).
- No corpo do PR, liste em português simples o que mudou, quais páginas foram
  criadas ou alteradas e o resultado dos testes abaixo.

## 2. Rode os testes antes de abrir o PR

```bash
pip install -e ".[dev]"
pytest -q
realmetaverso verificar          # numeração, sitemap, sw.js e links internos
npm ci && npm test
node scripts/conselho.mjs        # perfis do Conselho e .codex/agents em dia
```

Se algum falhar, corrija antes de abrir o PR ou explique a falha no PR.

## 3. Arquivos e links

- **Não dependa de sites temporários.** Não aponte links, imagens ou `og:image`
  para endereços `*.chatgpt.site` ou outras hospedagens de rascunho. Copie o
  conteúdo para dentro deste repositório e use o endereço
  `https://aldenirfilho.github.io/realmetaverso/...`.
- **PDFs leves.** Mantenha cada PDF abaixo de 10 MB (imagens em JPEG
  qualidade ~80, sem codificação ASCII85). O botão "guardar tudo offline" do
  `sw.js` baixa todos os PDFs listados em `PDFS`.
- Imagens novas em `.webp`, com `alt` descritivo.
- Página nova: inclua no `sitemap.xml`, no `sw.js` (`ESSENCIAIS` e, se tiver
  PDF, `PDFS`) e troque `VERSAO` no `sw.js`.
- Página nova em português deve ganhar a versão em inglês em `en/<mesmo caminho>/`
  no mesmo PR, ou o PR deve dizer que ela ficou só em português.

## 4. Privacidade

Não publique dados pessoais do autor ou de terceiros (endereço, telefone,
e-mail pessoal, CPF, dados de saúde, processos judiciais ou família), nem
chaves, senhas ou tokens.
