# KIVA · Homologação web

Interface estática para o ambiente privado de homologação. O repositório é público; não coloque credenciais, tokens, chaves privadas, exportações de workflows ou dados conversacionais aqui.

## Estado

O front está publicado em [https://kivawellness-brasil.github.io/KIVA-Homologacao/](https://kivawellness-brasil.github.io/KIVA-Homologacao/) e o webhook exclusivo de homologação está publicado e ativo no n8n. A validação de conversa ponta a ponta está pendente; o uso depende de credencial Basic Auth temporária fornecida pela KIVA.

## Arquivos

- `index.html`, `chat.css`, `chat.js` e `config.js` compõem o front.
- `config.js` contém apenas a URL da rota exclusiva e a origem CORS.
- O front envia Basic Auth somente por HTTPS e não grava a credencial em arquivo ou armazenamento persistente do navegador.
- O `sessionId` mantém continuidade na mesma aba; `Nova conversa` inicia outra sessão.

## Segurança e publicação

- A autenticação é validada pelo nó Webhook do n8n. CORS restringe a origem, mas não substitui autenticação.
- A credencial é gerenciada pelo n8n e deve ser compartilhada com os avaliadores somente por canal seguro.
- GitHub Pages publica este repositório publicamente. A branch `main`, pasta `/` e HTTPS obrigatório estão configurados.
- O front não faz reenvio automático quando o resultado da resposta é incerto.
