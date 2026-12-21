# Atendimento privado da sorveteria

Esta adaptação acrescenta respostas automáticas por palavras-chave nas conversas privadas. O fluxo de comandos de grupos permanece separado.

## Personalização

Edite `database/customer-service.json`:

- `storeName`: nome da sorveteria.
- `fallbackMessage`: resposta quando nenhuma regra corresponde.
- `rules`: lista de regras avaliada de cima para baixo.
- `keywords`: palavras e expressões que acionam uma resposta.
- `response`: mensagem enviada ao cliente.
- `enabled: false`: desativa uma regra; o `enabled` da raiz desativa o atendente inteiro.
- `{nome}` e `{loja}`: variáveis para o nome público do perfil do WhatsApp e o nome da loja.

Substitua todos os trechos entre colchetes pelos dados reais antes de divulgar o número aos clientes. As configurações são lidas a cada mensagem, então alterações no JSON entram em vigor sem reiniciar o processo.

## Instalação e teste

Na pasta principal do repositório, execute:

```bash
npm install
npm run test:all
npm start
```

Na primeira configuração do Takeshi, escolha **base completa** para manter os comandos existentes. Spider X API e Linker são opcionais e não são necessários para as respostas predefinidas.

## Parear com o WhatsApp

O projeto usa Baileys, uma integração não oficial baseada no WhatsApp Web, e não a WhatsApp Business Platform oficial.

1. Execute `npm start` no computador ou servidor que ficará ligado.
2. Quando solicitado, informe o número da linha que será dedicada ao bot, com DDI e DDD.
3. O terminal mostrará um código de pareamento.
4. No WhatsApp dessa linha, abra **Aparelhos conectados → Conectar aparelho → Conectar com número de telefone** e digite o código exibido.
5. Aguarde a confirmação. A sessão fica em `assets/auth/baileys/state.sqlite`.

Não publique nem compartilhe `assets/auth/baileys`: essa pasta contém a sessão autenticada. Não rode a mesma sessão ao mesmo tempo em dois servidores/computadores.

## Limites desta primeira etapa

O atendente responde por palavras-chave e mensagens fixas. Ainda não há carrinho, registro de pedidos, cálculo automático de entrega, pagamento, painel de atendentes, transferência real para uma pessoa ou IA generativa. A regra "Atendente humano" apenas envia o texto configurado; não notifica a equipe nem transfere a conversa.
