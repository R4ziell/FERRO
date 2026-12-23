# Desenvolvimento

## Como a interface é carregada

[O HTML](../frontend/index.html) define a ordem dos scripts clássicos. Confira essa ordem antes de mover um arquivo ou convertê-lo em módulo. O [service worker](../frontend/sw.js) mantém uma lista própria de recursos e versões de cache. Ao atualizar um recurso, confira também as referências no HTML, no CSS e no cache.

| Área | Arquivos em `frontend/` |
| --- | --- |
| Inicialização, estado e conta | `app.js`, `model.js`, `account.js`, `access.js` |
| Treino | `planner.js`, `training.js`, `editor.js`, `timers.js` |
| Cardio e trajetos | `activity.js`, `motion.js`, `routes.js` |
| Comunidade e avisos | `community.js`, `club.js`, `alerts.js` |
| Integração com Capacitor | `mobile.js` |

## Ambiente local

[O build](../scripts/build.mjs) reúne os quatro scripts do Worker no mesmo escopo, importa o transporte Web Push e incorpora os recursos de `frontend/` em base64. Ao incluir uma nova extensão, atualize [os tipos MIME](../scripts/types.mjs). O comando `npm run build` gera o módulo sem o administrador simulado.

[O servidor local](../scripts/dev.mjs) monta o mesmo módulo em memória no Miniflare. Uma camada exclusiva do simulador remove os cabeçalhos de identidade enviados pelo cliente e, no modo padrão, simula o administrador para a web sem sessão. Requisições móveis e sessões por e-mail usam o fluxo de autenticação do Worker. O modo `--guest` desliga a identidade fictícia. O login externo com ChatGPT não está disponível. O simulador bloqueia requisições externas do Worker. Recursos do navegador, como mapas, podem usar a internet.

- O servidor escuta em `127.0.0.1`. A variável `PORT` altera a porta. Não exponha o administrador de desenvolvimento na rede.
- As migrações em [backend/drizzle](../backend/drizzle/) são aplicadas em ordem e registradas em `local_migrations`. Use o separador `--> statement-breakpoint` entre instruções. Para alterar o esquema, crie outro arquivo numerado.
- Os dados do D1 ficam em `.ferro/d1/`. O navegador mantém dados adicionais por origem. Para começar do zero, encerre o servidor, renomeie a pasta do banco para preservar a cópia e use um perfil novo do navegador.
- Após alterações, reinicie o servidor. Se a interface permanecer antiga, limpe o cache do service worker da origem local. Para distribuir alterações, atualize as versões em `index.html` e `sw.js`.

## Testes

`npm test` usa bancos descartáveis, incluindo um teste que reinicia o simulador para conferir a persistência. O teste Playwright inicia seu próprio servidor e usa dois contextos de navegador. Para usar o Chrome instalado no Windows em vez do Chromium do Playwright, rode no PowerShell

```powershell
$env:FERRO_BROWSER = 'chrome'
npm run test:browser
```

## Aplicativos de desenvolvimento

Os comandos móveis criam ou sincronizam projetos gerados em `.ferro/mobile/` com identificador `app.ferro.treino.dev`. Mantenha `npm run dev` ativo. Se trocar a porta, use a mesma variável `PORT` na geração. Os projetos carregam a interface por HTTP local e usam as APIs web. Não distribua esses projetos.

- **Android** — Com Android Studio, JDK e SDK instalados, execute `npm run mobile -- android`, abra `.ferro/mobile/android` e conecte o emulador ou aparelho por `adb reverse tcp:8787 tcp:8787`. Execute a variante de depuração.
- **iOS** — No Mac, execute `npm run mobile -- ios` e abra `.ferro/mobile/ios/App/App.xcodeproj` no Xcode. Use o simulador na mesma máquina que o servidor.

O pacote original não trouxe o plugin Ferro. Para recuperar o comportamento nativo, faltam o cofre de credenciais, a gravação em segundo plano, a exportação de saúde e os avisos sociais. Confira as chamadas em `mobile.js`, `activity.js`, `alerts.js` e `access.js`. Fora do modo web local, a ponte original aponta para o domínio remoto fixado em `mobile.js`.

## Antes de publicar

| Configuração | Uso |
| --- | --- |
| `DB` | Binding do D1. As [sete migrações](../backend/drizzle/) vão de 0000 a 0006. |
| `FERRO_ADMIN` | E-mail usado nas verificações administrativas. |
| `FERRO_WEB_PUSH` | Configuração JSON da entrega de notificações. |

Mantenha segredos fora do Git. O código usa cabeçalhos de identidade fornecidos pela hospedagem. Antes de publicar, confirme que o serviço de entrada autentica o usuário e impede que o cliente forneça esses cabeçalhos diretamente.

Configure o D1 e aplique as migrações no ambiente de destino. Valide o domínio do transporte Web Push em `notifications.js`, o QR de compartilhamento, as sessões e o envio de notificações em homologação. O build local não faz deploy.

Os ZIPs e o README anterior continuam no commit `2d114ca`. O manifesto importado em `5d12212` registra os scripts originais ausentes.
