# PedidoExpress
Site de pedidos para hamburgueria com envio pelo WhatsApp (HTML, CSS e JavaScript puro).

## Abrir no VS Code
1. Extraia o ZIP e abra a pasta `PedidoExpress` (Arquivo > Abrir Pasta).
2. Instale a extensão Live Server, clique com o botão direito em `index.html` e escolha "Open with Live Server".

## Configurar (em `produtos.js`)
- WhatsApp: `LOJA.whatsapp`, com 55 + DDD + número, só dígitos.
- Taxa e horário: `LOJA.taxaEntrega` e `LOJA.horario`.
- Preços: campo `preco` de cada produto, tipo, tamanho ou adicional.
- Novo produto: copie uma linha de `PRODUTOS` e use um `id` único.
- Foto: salve em `assets/imagens/` e preencha `imagem`.

## Publicar na Vercel
1. Envie a pasta para um repositório no GitHub.
2. Em vercel.com, clique em Add New > Project e importe o repositório.
3. Framework Preset: Other. Sem comando de build. Clique em Deploy.
