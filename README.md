# FERRO

Diário de treino em português para planejar sessões, registrar musculação e cardio, acompanhar a recuperação e compartilhar atividades com amigos.

**Versão 3.0.5 · Prévia web disponível**

Este repositório contém a interface web/PWA, o código do Cloudflare Worker e as migrações do banco D1. O pacote recebido está incompleto. Login, sincronização e recursos sociais dependem da API hospedada.

## Abrir a interface

Use Node.js 24 atualizado (24.2 ou superior na série 24). Na raiz do projeto, execute

```sh
npm run dev
```

Abra [127.0.0.1:4173](http://127.0.0.1:4173/) e encerre com Ctrl+C. A prévia usa apenas módulos do Node. A variável `PORT` permite trocar a porta.

A prévia serve apenas `frontend/`. Chamadas a `/api/` recebem HTTP 503 e a interface pode permanecer na tela de acesso. Use dados fictícios. Se o navegador mostrar uma versão antiga, remova o service worker **da origem local** nas ferramentas do navegador e recarregue.

## Verificar o projeto

```sh
npm test
```

Os testes conferem a sintaxe dos arquivos JavaScript, aplicam as migrações em SQLite na memória e solicitam os recursos da página ao servidor local. A execução dispensa instalação de dependências. A suíte original de integração e os projetos nativos estão ausentes.

## Onde trabalhar

| Caminho | Conteúdo |
| --- | --- |
| [frontend/](frontend/) | HTML, estilos, scripts, imagens, fontes e instalação da PWA |
| [backend/worker/](backend/worker/) | Rotas da API, identidade, comunidade e notificações |
| [backend/drizzle/](backend/drizzle/) | Migrações SQL em ordem numérica |
| [scripts/](scripts/) | Servidor de prévia e testes locais |

Consulte o [guia técnico](docs/desenvolvimento.md) para localizar módulos e recuperar o ambiente completo. O [guia de uso da versão 3.0.2](docs/uso.md) registra os fluxos de treino, permissões e estimativas descritos anteriormente.
