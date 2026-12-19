# KIVA · Homologação web

Front-end estático do ambiente privado de homologação. O repositório é público; nele não devem existir credenciais, tokens, chaves privadas, exportações de workflows ou dados conversacionais.

## Preparação

- `index.html`, `chat.css`, `chat.js` e `config.js` formam o front publicado.
- O `config.js` contém apenas a rota pública de um webhook exclusivo e a origem CORS permitida; não contém autenticação.
- A credencial Basic deve ser armazenada no n8n como credencial gerenciada e digitada pelo avaliador no navegador. A página mantém o cabeçalho de autenticação somente em memória até sair/recarregar.
- O webhook deve permitir somente a origem `https://kivawellness-brasil.github.io`, exigir Basic Auth no próprio Webhook node e responder a 429 quando o limite for atingido.
- Publicação Pages recomendada: branch `main`, pasta `/` (raiz), HTTPS obrigatório. O arquivo `.nojekyll` já está incluído.

O site ainda não está publicado até que o webhook isolado seja criado/configurado e os arquivos sejam enviados ao repositório.