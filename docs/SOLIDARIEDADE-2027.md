# Painel de Solidariedade 2027 — manutenção e governança

A página pública é parte do RESGATE 360X e do Ecossistema 360X. É um painel informativo, não uma plataforma de arrecadação, transferência ou gestão bancária. A integração com a Bolsa de Ajuda 360X usa apenas totais institucionais agregados; a relação com o Orçamento Contínuo 360X consiste em uma regra de viabilidade e um exercício local de planejamento, sem conexão a contas ou registros financeiros pessoais.

## Dados e revisão

1. Consolidar registros autorizados em ambiente privado, com data de corte e deduplicação.
2. Conferir os totais em centavos por período e instituição; não publicar transações individuais, dados bancários, comprovantes, documentos pessoais, nomes de doadores ou dados de beneficiários.
3. Tratar períodos sem registros como não informados, nunca como confirmação de zero doações. Manter o fechamento histórico em separado do exercício de 2027.
4. Atualizar o JSON `solidarity-data` nas versões portuguesa e inglesa, mantendo a paridade. Em `monthly2027`, usar `amountCents` inteiro e `status` igual a `confirmed` ou `partial` quando houver registros; usar null e `no_record` ou `future_at_cutoff` nos meses não informados. Em `institutions2027`, registrar apenas objetos com `name` (nome institucional) e `amountCents` (total acumulado em centavos). A soma das instituições deve ser igual à dos meses registrados. Atualizar data de corte, textos estáticos de cobertura, testes do exercício e sitemap quando aplicável. Revisar a visualização, as somas, os totais e os estados vazios.
5. Registrar as fontes públicas consultadas, o escopo e a data. Existência de prestação de contas pública não comprova destinação dos recursos, idoneidade nem auditoria independente pelo projeto.
6. Submeter alterações em nova branch e PR, conforme AGENTS.md. A publicação é feita somente após revisão e integração autorizadas.

A meta de R$ 5.000 mensais é uma referência condicional: não é dívida, promessa, cobrança ou recomendação de doar em detrimento da alimentação, habitação, saúde, compromissos essenciais e segurança financeira. O exercício de planejamento não envia nem armazena informações.

Rotas:
- `resgate-360x/solidariedade-2027/`
- `en/resgate-360x/solidariedade-2027/`

O projeto não solicita Pix, não recebe valores e não oferece certificado de auditoria. Em caso de apoio, usar canais oficiais da organização escolhida após conferência independente.
