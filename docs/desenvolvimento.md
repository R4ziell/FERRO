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

No navegador, [mobile.js](../frontend/mobile.js) usa a API da mesma origem. No modo nativo, a ponte aponta para um domínio remoto fixo em `/api/mobile/`. Revise esse destino antes de testar em um aparelho.

## API e banco

[O Worker](../backend/worker/index.js) encaminha `/api/*` para o manipulador de contas e espera um mapa chamado `assets` para responder às demais rotas. O código chama funções de outros arquivos sem importações explícitas. O módulo de notificações também depende de `FerroTransport`. Carregar apenas o arquivo de entrada deixa essas referências sem definição.

| Configuração | Uso |
| --- | --- |
| `DB` | Binding do D1. As [sete migrações](../backend/drizzle/) vão de 0000 a 0006. |
| `FERRO_ADMIN` | E-mail usado nas verificações administrativas. |
| `FERRO_WEB_PUSH` | Configuração JSON da entrega de notificações. |

Mantenha segredos fora do Git. O código usa cabeçalhos de identidade fornecidos pela hospedagem. Antes de publicar, confirme que o serviço de entrada autentica o usuário e impede que o cliente forneça esses cabeçalhos diretamente.

## Recuperar o ambiente completo

1. Obtenha o processo original de build da 3.0.5, inclusive `scripts/build.mjs`, a configuração do Worker e os testes originais. Confira como ele monta os recursos, reúne os módulos e inclui o transporte de notificações. Adapte os caminhos antigos de `public/`, `worker/` e `drizzle/` à árvore atual.
2. Use `npm ci` na raiz para instalar as dependências preservadas pelo lockfile. Configure uma instância D1 de desenvolvimento e valide as migrações ali. O teste local usa SQLite vazio e não exercita o runtime D1.
3. Valide acesso, recuperação e sincronização com contas descartáveis antes de testar comunidade e notificações. Registre a versão, o navegador, os passos, o resultado esperado e o observado em cada falha. Remova informações pessoais e credenciais dos registros.
4. Para retomar Android e iOS, recupere `capacitor.config.json`, `android/` e `ios/` com os plugins personalizados antes de executar a sincronização do Capacitor.

Os ZIPs e o README anterior continuam no commit `2d114ca`. O comando `git show 2d114ca:README.md` exibe as instruções antigas. O manifesto importado no commit `5d12212` registra os nomes dos scripts de teste que faltam.
