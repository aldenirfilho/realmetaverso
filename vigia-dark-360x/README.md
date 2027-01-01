# VIGIA DARK 360X · Observatório defensivo

Observatório estático bilíngue, gratuito, sem cadastro ou telemetria própria. Não monitora em tempo real e não executa varreduras, coleta de dados pessoais ou acesso a mercados ilícitos.

## Boletins públicos

- Edições PT/EN: https://aldenirfilho.github.io/realmetaverso/vigia-dark-360x/#boletins e https://aldenirfilho.github.io/realmetaverso/en/vigia-dark-360x/#boletins
- Um dia específico: use `?data=YYYY-MM-DD#boletins` sobre a página pública.
- A primeira edição é integralmente visível no HTML estático mesmo sem JavaScript ou conexão; o arquivo consultado por JavaScript pode incluir edições novas e o seletor mostra datas disponíveis verificadas. Essa consulta ao GitHub não envia credenciais, referrer ou informações do checklist. O provedor de hospedagem processa os dados normais da requisição de rede.
- Arquivo remoto: branch `edicoes-vigia-dark-360x` do mesmo repositório com `vigia-dark-360x/edicoes/indice.json` e `vigia-dark-360x/edicoes/YYYY-MM-DD.json`. O navegador valida integralmente os arquivos, datas, chaves, tamanho, campos bilíngues, prioridades e links HTTPS de domínios oficiais permitidos. Um arquivo inválido não substitui a edição exibida.
- A cópia inicial na main é contingência de leitura; atualizações de arquivo diário não exigem alterar a main. Não publique dados privados ou material ofensivo no branch, que é público.

### Formato de dados (schema 1)

Índice: uma lista estritamente decrescente por `data`, sem datas futuras nem repetidas, até 1800 registros. Cada registro: `{"data":"YYYY-MM-DD","titulo":{"pt":"...","en":"..."}}`.

Edição: campos obrigatórios e únicos:

| Campo | Formato |
|---|---|
| `schema` | `1` |
| `data` | YYYY-MM-DD, data Fortaleza e igual ao nome do arquivo |
| `horario` | HH:MM, hora local de fechamento |
| `fuso` | `America/Fortaleza` |
| `status` | `verificado`, `sem_novidades_confirmadas` ou `verificacao_incompleta` |
| `nota` | `{"pt":"...","en":"..."}`, máximo 900 caracteres por idioma |
| `itens` | Lista até 10 notas; `verificado` exige ao menos uma; `sem_novidades_confirmadas` exige lista vazia |

Cada item contém exatamente `id` (slug ASCII minúsculo único, até 100 caracteres), `prioridade` (`alta`, `moderada`, `informativa`), `titulo` (PT/EN até 180 caracteres), `resumo` e `defesa` (PT/EN, até 1000 caracteres cada), e `fontes` (1–5 registros de URLs distintas).

Cada fonte contém exatamente `nome` (até 110 caracteres), `data` (YYYY-MM-DD, não futura em relação à edição), `tipo_data` (`publicada`, `consultada` ou `incluida_kev`) e `url` (HTTPS, sem credenciais, porta, query ou fragmento; domínio exato permitido em `boletins.js`). Os textos não contêm HTML nem caracteres de controle. Cada JSON tem limite de 512 KiB.

### Rotina editorial e permissão de publicação

1. Consultar fontes públicas autorizadas; abrir e conferir a publicação oficial, URL, data, escopo e recomendações.
2. Registrar datas exatas e distinguir publicação, consulta e inclusão em catálogo KEV. Distinguir ameaça documentada de orientação preventiva e informação incompleta; classificação é prioridade editorial defensiva, não gravidade oficial nem confirmação de comprometimento local.
3. Incluir apenas recomendações defensivas, sem identificadores pessoais, credenciais, dados de pacientes, ativos privados, instruções operacionais de exploração, amostras de malware ou links a mercados clandestinos.
4. Se houver mudanças relevantes, publicar apenas itens verificados. Caso nenhuma novidade seja confirmada após consulta efetiva, usar `sem_novidades_confirmadas` com nota que não implica ausência de ameaças. Em falha/limitação de pesquisa, usar `verificacao_incompleta`, sem inventar relatos.
5. A atualização autorizada é restrita aos dois caminhos de dados públicos na branch exclusiva: edição da data Fortaleza e índice. Validar a edição e índice, preservar arquivo histórico, confirmar o HEAD atual e realizar commit atômico e não forçado no branch dedicado. Nunca escrever em main, código, workflows, permissões, configurações, arquivos privados ou outros projetos por essa rotina. Falhas, inconsistências ou suspeita de informação pessoal exigem parar e sinalizar ao responsável.

## Integração

Diretórios público e global, NEXUS 360X, metodologia de verificação SENTINELA 360X no Jornal Radar Diário, busca interna, sitemap e service worker. O checklist é temporário e não persiste respostas. Links de fontes oficiais são explicitamente acionados pelo leitor; apenas o arquivo público de edições é consultado pelo novo script. O princípio A Honra Acima do Poder é referência editorial; não há alteração dos axiomas ou do cânone.
