# FERRO 3.0.5 — Backend

- `backend/worker/`: Cloudflare Worker/API, identidade, comunidade e notificações.
- `backend/drizzle/`: migrações SQL do banco D1.
- `package.json` e `package-lock.json`: dependências do projeto completo.

**Importante:** este é um recorte organizado do código original, não um deploy independente. O build oficial do pacote completo também incorpora os arquivos do frontend (`public/`) e usa `scripts/build.mjs`. Preserve o projeto completo para publicar e executar os testes. Configure bindings e segredos no ambiente de hospedagem; nunca coloque chaves privadas no frontend ou no Git.
