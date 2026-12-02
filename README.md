# Sistema Charm

Sistema de gestão para salão de beleza, em português. MVP web sem dependências externas: painel, agenda, clientes, equipe, serviços e caixa, com persistência local em `data/db.json`.

## Requisitos

Node.js 20 ou mais recente. Nenhum pacote npm adicional é necessário.

## Iniciar

```bash
npm start
```

Abra http://localhost:4173. O servidor cria dados de demonstração na primeira inicialização; eles podem ser apagados em Configurações.

## Escopo atual

Este é um primeiro MVP local para validar o fluxo de gestão. O JSON local não substitui uma base de dados multiusuário; login, sincronização remota, backups, pagamentos, integrações e controles de produção são etapas posteriores.
