# FERRO

Diário de treino em português para planejar sessões, registrar musculação e cardio, acompanhar a recuperação e compartilhar atividades com amigos.

**3.0.5 · Desenvolvimento local**

## Começar

Com Node.js 24 atualizado e npm, execute na raiz do repositório

```sh
npm ci
npm run dev
```

Abra [127.0.0.1:8787](http://127.0.0.1:8787/) e selecione **Concordar e criar meu perfil**. O servidor usa um administrador fictício e um banco D1 local. Use apenas dados de teste. Encerre com Ctrl+C e reinicie após editar os arquivos.

Para cadastrar outro atleta, abra **Convidar**, use um endereço fictício e copie o link e o código de verificação de **Prefiro enviar pelo webmail**. Abra o link em outro perfil de navegador no mesmo computador. O envio de e-mail é manual.

| Comando | Resultado |
| --- | --- |
| `npm run dev -- --guest` | Login por e-mail em [127.0.0.1:8788](http://127.0.0.1:8788/) com o mesmo banco. Encerre o servidor anterior antes de alternar. |
| `npm run preview` | Prévia estática na porta 4173, sem API |
| `npm run build` | Worker com recursos da PWA em `dist/worker.mjs` |
| `npm test` | Testes de sintaxe, migrações, servidor e API |
| `npx playwright install chromium` | Instalação do navegador para testes |
| `npm run test:browser` | Cadastro por convite e retomada de treino |
| `npm run mobile -- android` ou `npm run mobile -- ios` | Projeto Capacitor para carregar a PWA local |

## Onde trabalhar

| Caminho | Conteúdo |
| --- | --- |
| [frontend/](frontend/) | HTML, estilos, scripts, imagens, fontes e instalação da PWA |
| [backend/worker/](backend/worker/) | API, identidade, comunidade e notificações |
| [backend/drizzle/](backend/drizzle/) | Migrações SQL em ordem numérica |
| [scripts/](scripts/) | Build, servidores locais, geração dos projetos móveis e testes |

O [guia técnico](docs/desenvolvimento.md) explica a identidade simulada, a persistência, os requisitos móveis e o que falta para produção. O [guia de uso da 3.0.2](docs/uso.md) preserva os fluxos descritos na versão anterior.
