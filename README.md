[LEIA-ME.md](https://github.com/user-attachments/files/36774015/LEIA-ME.md)
# FERRO 3.0.2 • Treino, recuperação e comunidade

Consulte [o relatório](FERRO-3.0.2-Relatorio.md) para o uso dos novos módulos, controles de privacidade, dados opcionais e limites. As artes ficam em insignias/ no ZIP. Rode `node scripts/insignias.mjs` para gerar uma cópia.

O projeto usa o mesmo frontend para [o site](https://ferro-treino-rz.danieljuniorsap.chatgpt.site), a PWA, o Android e o iOS. A versão de teste para Android usa o servidor real. Prefira uma conta de teste convidada até validar o aparelho.

## Para usar

- No site, entre como de costume. Para instalar como PWA no iPhone, abra o endereço no Safari e use Compartilhar → Adicionar à Tela de Início. O navegador pode parar a localização em segundo plano e não disponibiliza o pedômetro nativo.
- Se usa só ChatGPT, entre pelo site com a mesma conta e ative o acesso por e-mail no perfil. Guarde a chave de recuperação fora do telefone. Nos apps, use o e-mail e a senha da conta já vinculada. O link do app abre o site. A volta ao aplicativo é manual, sem transferência de sessão do navegador. A recuperação usa a chave privada já oferecida pelo Ferro. Cadastro novo precisa de convite e código de verificação.
- No Android 8 ou mais recente com WebView atualizado, instale o APK FERRO 3.0.2 Teste em paralelo. O identificador e a chave de depuração são novos. Não desinstale a versão antiga se precisar acessar rotas e arquivos locais. Termine as gravações e sincronize antes de alternar.
- Em Avisos → Avisos com o app fechado, ative a entrega individual. No iPhone com iOS 16.4 ou superior, use o ícone da Tela de Início para ativar Web Push. No aplicativo nativo, a opção habilita consultas de segundo plano.
- No início, abra **Cardio → Iniciar atividade**. Escolha caminhada, corrida ou ciclismo ao ar livre, caminhada ou corrida na esteira, ou cardio livre. Na esteira, informe a velocidade fixa se quiser distância estimada. Se a velocidade variar, prefira registrar manualmente os totais do painel.
- Escolha uma meta se quiser. A meta de tempo também ativa a contagem regressiva. Atingir uma meta não encerra a atividade. O relógio pode ser ajustado sem apagar o tempo ativo. No ícone de relógio da tela inicial, defina o descanso padrão, salve atalhos ou inicie um cronômetro. Para avisos locais, ative-os no app e aceite a solicitação do sistema.
- Fechar o diálogo mantém o cardio. Para parar, use Pausar ou Concluir. Ao reabrir uma atividade interrompida, confira o último ponto salvo, retome, salve ou descarte. O tempo de uma interrupção sem evidência de gravação não é somado ao tempo ativo.
- O histórico tem estatísticas e prévias de cartões quadrados e verticais. Por padrão ficam ocultos os passos, as calorias e as pontas do trajeto. O restante do percurso ainda pode revelar locais. Revise antes de compartilhar. Nenhuma postagem é automática.

## Dados e permissões

O primeiro login requer internet. O aplicativo nativo armazena a credencial no Android Keystore com AES-GCM ou nas Chaves do iOS. O retorno offline exige perfil local do mesmo aparelho e sessão previamente confirmada dentro da validade local. Revogações fora de linha só podem ser reconhecidas ao reconectar. A sincronização continua usando o perfil com revisão do servidor, inclusive para os resumos de cardio e os tempos salvos. Se houver conflito entre aparelhos, o Ferro preserva a cópia local e avisa. Não houve migração de tabelas nem redefinição de contas.

O Worker em worker/index.js mantém /api/ na origem do site. A ponte CapacitorHttp envia JSON por HTTPS para /api/mobile/ no mesmo domínio de produção, com origem exata do app e a sessão vinculada ao aparelho. A identidade do login hospedado não é aceita nessa rota. Não há segredos de servidor no aplicativo. O acesso de dono continua dependendo da identidade verificada pelo servidor. A automação do Fiscal continua no servidor.

A rota completa e o rascunho ficam no IndexedDB da instalação, separados por perfil. Enquanto o app nativo registra, há também um arquivo privado de eventos do sensor, removido ao salvar ou descartar. O resumo em nuvem não inclui as coordenadas. A rota não reaparece em outro aparelho nem no backup JSON. Não limpe o armazenamento nem desinstale se quiser mantê-la. Remover um resumo em outro aparelho não apaga arquivos locais que estejam fora de linha. As opções de mapa usam blocos de imagem do [OpenStreetMap](https://www.openstreetmap.org/copyright) e consultam a área aproximada pela internet. Sem internet, permanece o traçado local.

- Android pede localização precisa ao usar GPS, reconhecimento de atividade e, em versões compatíveis, notificações. O serviço em primeiro plano usa os tipos localização e saúde aplicáveis. Comece com o app aberto. O GPS utiliza os serviços do Google Play. Passos dependem de TYPE_STEP_COUNTER ou TYPE_STEP_DETECTOR. Sem permissão ou sensor, o dado pode ficar em branco.
- iOS tem alvo mínimo 15, autorização durante o uso, localização em segundo plano, Movimento e Preparo Físico, avisos locais e acesso opcional ao Saúde. Core Motion consulta o intervalo antes de fechar o trecho. A suspensão do sistema pode atrasar eventos, especialmente em atividades internas sem GPS. Nenhum aplicativo para watchOS está incluído.
- Em ambos, o sistema pode restringir captura com economia de bateria, encerramento forçado ou permissões revogadas. Avisos de tempo dependem do sistema. Metas de distância, calorias e passos podem ser reconhecidas apenas na volta à tela se a interface estava suspensa. Lacunas de GPS não geram distância artificial.
- A exportação manual pede ao Health Connect ou Saúde a leitura de exercícios sobrepostos e a gravação de treino, distância e energia, quando disponíveis. A rota completa exige seleção separada. Passos só são enviados ao Health Connect se selecionados. O iOS não reenvia passos. Confirme que nenhum relógio ou outro app já salvou o treino. Leitura negada ou dados ainda não sincronizados podem impedir a detecção de sobreposição. Excluir no Ferro não apaga o que já foi exportado.

## Como são feitas as estimativas

Com peso em kg e velocidade média convertida para metros por minuto, o modelo de caminhada ou corrida usa o custo de oxigênio acima do repouso das equações da ACSM. Na caminhada usa 0,1 × velocidade + 1,8 × velocidade × inclinação. Na corrida usa 0,2 × velocidade + 0,9 × velocidade × inclinação. A inclinação da esteira é uma fração. No exterior o cálculo é para terreno plano. O custo em mL/kg/min é multiplicado pelo peso e pelos minutos ativos e dividido por 200 para obter kcal ativas aproximadas. Em cardio livre usa 3,5 × (MET informado − 1) como custo líquido. A estimativa perde precisão fora de esforço estável. Não há medição de frequência cardíaca. O lançamento manual antigo mantém seu cálculo de calorias totais e fica fora da soma de calorias ativas.

## Compilar e testar

Use Node 24. Na raiz, execute os comandos abaixo.

```sh
npm ci
npm test
npm run sync
```

Para Android, use Android Studio com JDK 21, SDK 36 e ferramentas de compilação 35.0.0. O projeto usa Gradle 8.14.3 e Android Gradle Plugin 8.13.0. Abra com `npx cap open android`. No Windows substitua ./gradlew por gradlew.bat.

```sh
cd android
./gradlew :app:testDebugUnitTest :app:assembleDebug :app:bundleDebug :app:bundleRelease
```

Os resultados ficam em android/app/build/outputs. O APK de depuração não é uma versão de loja. Assine o pacote release com uma chave de distribuição própria antes de distribuir. Nenhuma chave particular acompanha o projeto.

Para iOS, num Mac com Xcode compatível com Capacitor 8, rode `npx cap open ios`. Abra o alvo App, selecione a equipe, confira o identificador de pacote, HealthKit e Background Modes → Location updates e Background fetch. Resolva os pacotes Swift, selecione o iPhone e execute. Para arquivar, selecione destino físico genérico e Product → Archive. Confira a assinatura, os motivos de acesso às APIs e as declarações de privacidade antes de distribuir. O identificador provisório é app.ferro.treino. Não há IPA assinado neste pacote.

## Arquivos e dependências

- Novos módulos em public/ incluem mobile.js, motion.js, activity.js, routes.js, timers.js e activity.css.
- Integrações em public/ incluem index.html, sw.js, app.js, model.js, account.js, access.js, club.js, editor.js, tools.js, insights.js e fiscal.js. A camada social está em worker/community.js. A autenticação permanece em worker/identity.js. As migrações SQL ficam em drizzle/. Mantenha os segredos de produção configurados fora do código.
- Em android/, a atividade principal em Kotlin, FerroPlugin, TrackService, SessionLog e Health substituem ou complementam o projeto Capacitor. Foram ajustados manifesto, recursos e Gradle. Em ios/, Ferro.swift, App.entitlements e PrivacyInfo.xcprivacy foram incluídos com os ajustes do projeto, storyboard principal, ícones, Info.plist e pacotes Swift.
- capacitor.config.json e package*.json fixam as dependências pelo lockfile. Capacitor 8.7.1 usa Filesystem, Share, Local Notifications e Haptics. Android usa Fused Location 21.3.0, Health Connect 1.1.0 e corrotinas 1.10.2. iOS usa as APIs do sistema. jsdom e fake-indexeddb são exclusivos dos testes.
- scripts/check.mjs e scripts/fitness.mjs foram adaptados. scripts/cardio.mjs e scripts/activity-dom.mjs e os testes de SessionLog foram acrescentados. Testes locais usam perfis e dados descartáveis. A sincronização simulada no transporte usa o Worker real e um banco SQLite temporário.

## Validação e reversão

A validação local cobre o Worker, a separação de perfis, o login e a recuperação, convites, versões concorrentes, o Fiscal e a agenda, a lógica de GPS e passos, relógios, recuperação offline, calorias, ações do histórico e arquivos do Android. A verificação de sintaxe do Swift e dos arquivos do Xcode não comprova que o SDK da Apple compilou o app. Em aparelhos reais ainda é preciso testar login, reinício, sincronização cruzada, cadência de amostras, música, segundo plano, tela bloqueada, falta e retorno de conexão, mapas, compartilhamento, notificações, Health Connect e Saúde.

Antes de reverter, sincronize e exporte o JSON de cada conta pelo perfil. Guarde os dados locais e finalize as gravações. O arquivo de reversão no ZIP contém o código do site anterior, sem dados de usuários. Para reverter, restaure a versão anterior pelo histórico do site ou gere e publique o pacote desse código no mesmo projeto, mantendo o banco. Mantenha as tabelas adicionais e não apague os dados dos aparelhos. O código anterior incluído é o 3.0.1, versão 11 do site, em reverter/FERRO-web-v11.zip. Pause as novas entregas de avisos e mantenha as tabelas da migração. A 3.0.1 desconhece os oito novos marcos.

## Servidor e entrega de notificações

A tarefa `npm test` também executa `node scripts/build.mjs`. A saída é `dist/server/index.js`, acompanhada do manifesto e de sete migrações em `dist/.openai/`. O app precisa de Worker, HTTPS e banco SQL compatível com a vinculação DB. Aplique migrações uma única vez, em ordem, respeitando o histórico do provedor. Para quem parte da 3.0.1, somente a 0006 é nova. Não aplique migrações antigas novamente. Para testes, o projeto prepara bancos SQLite descartáveis.

- O ambiente web atual usa o segredo de servidor `FERRO_WEB_PUSH`. Ele contém um objeto JSON com os campos `publicKey` e `privateKey` de um par VAPID P-256 no formato base64url. Mantenha-o estável. Para outra instalação use chaves próprias em um cofre de segredos, ajuste a origem no servidor e nos clientes e nunca distribua a chave privada. Sem configuração, a ativação informa indisponibilidade. Ao substituir as chaves, solicite nova inscrição nos aparelhos.
- `public/alerts.js` administra as permissões e `public/sw.js` mostra uma mensagem social genérica. `worker/notifications.js` exige sessão na inscrição e usa a biblioteca de Web Push empacotada com esbuild. O recibo de teste aceita uma prova descartável. O servidor valida os destinos de entrega e não segue redirecionamentos. Os dados do treino e textos privados ficam fora da mensagem social.
- Os clientes nativos consultam a conta com a sessão armazenada no aparelho. O Android usa JobScheduler. O iOS usa BGAppRefreshTask. A janela de consulta considera novidades das últimas três horas, com preferências por conta. O horário efetivo depende da plataforma. As notificações nativas locais continuam com permissões separadas das autorizações da PWA.
- `scripts/upgrade.mjs` e `scripts/notifications.mjs` cobrem migração, inscrições, recebimento, supressão, clique e consultas sem envio para pessoas reais. A biblioteca http_ece é usada somente para testes. O teste opcional de renderização de cartões aceita o caminho de @napi-rs/canvas na variável FERRO_CANVAS_TEST e a pasta de saída em FERRO_TEST_OUT.
