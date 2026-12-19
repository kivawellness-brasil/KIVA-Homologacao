# KIVA · Homologação web

Interface estática para o ambiente privado de homologação. O repositório é público; não coloque credenciais, tokens, chaves privadas, exportações de workflows ou dados conversacionais aqui.

## Estado

O front está publicado em [https://kivawellness-brasil.github.io/KIVA-Homologacao/](https://kivawellness-brasil.github.io/KIVA-Homologacao/). A interface abre por HTTPS. A comunicação de chat depende da ativação do webhook isolado no n8n; até a configuração da autenticação server-side, não há atendimento conversacional disponível.

## Arquivos

- `index.html`, `chat.css`, `chat.js` e `config.js` compõem o front.
- `config.js` contém apenas a URL da rota exclusiva e a origem CORS.
- O front solicita uma credencial temporária ao avaliador e envia Basic Auth somente por HTTPS; não a grava em arquivo ou armazenamento persistente do navegador.
- O `sessionId` mantém continuidade na mesma aba; `Nova conversa` inicia outra sessão.

## Segurança e publicação

- A autenticação precisa ser validada pelo nó Webhook do n8n. Não confie em CORS como mecanismo de autenticação.
- A credencial é gerenciada pelo n8n e deve ser compartilhada com os avaliadores somente por canal seguro.
- GitHub Pages publica este repositório publicamente. A branch `main`, pasta `/` e HTTPS obrigatório estão configurados.
- O front não faz reenvio automático quando o resultado da resposta é incerto.
