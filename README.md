# O Despertar — aplicativo instalável (PWA)

Aplicativo pessoal para acompanhar a rotina a partir de **segunda-feira, 28 de dezembro de 2026**, e durante 2027:

- missão do dia com porcentagem e o que falta;
- treino em casa seg/qua/sex até a matrícula na academia (depois, a missão vira academia ao marcar "Já me matriculei na academia"), corrida, leitura, trabalho, descanso e sono;
- modo dia difícil, com versão mínima que conta como vitória;
- check-in de energia, humor e sono;
- alimentação com estimativa aproximada de calorias e marcação simples de proteína;
- cartão compacto "Cuidados do dia": água em litros com botões de +250 ml e +500 ml e meta editável em litros, sono, alongamento de 5 minutos e prática diária de persuasão;
- revisão semanal de domingo (o que funcionou, o que ajustar, foco da semana);
- peso, cintura, roupas, fotos de progresso e antes/depois;
- visual de jogo: HUD com nível e XP, missões diárias e semanais, estrelas e troféus;
- ficha do personagem com nome, idade, altura, peso, características e objetivo;
- livro atual com total de páginas, páginas lidas e barra de progresso;
- diário do dia a dia com busca, edição e humor;
- retrospectiva mensal e anual e card para publicar.

As abas são **Hoje**, **Missões** (missões, livro, mapa da semana, progresso e troféus), **Diário** e **Evolução** (ficha do personagem, peso, fotos, retrospectiva e backup).

> **Nunca usou o GitHub?** Abra o arquivo **[GUIA-PASSO-A-PASSO.md](GUIA-PASSO-A-PASSO.md)**. Ele explica tudo com calma, sem comandos e sem terminal.

## Privacidade

- O **código** fica visível para qualquer pessoa se o repositório for público. Não há endereços nem dados pessoais no código.
- Os **registros** (peso, fotos, refeições, check-ins e anotações) ficam salvos **somente no aparelho** onde o aplicativo é usado.
- Não existe servidor, conta, rastreamento ou envio de dados.
- Use **Evolução → Exportar backup** de vez em quando e guarde o arquivo em local seguro.
- **Não apague o ícone da tela inicial sem exportar um backup antes** — o iPhone pode apagar os dados junto. Abra sempre pelo ícone: o link no Safari guarda dados separados.

## Publicar no GitHub Pages (resumo)

1. Crie um repositório público no GitHub, por exemplo `minha-rotina-2027`.
2. Envie **o conteúdo desta pasta** para a raiz do repositório. O arquivo `index.html` precisa ficar na raiz, e não dentro de outra pasta.
3. No repositório, abra **Settings → Pages**.
4. Em **Build and deployment → Source**, escolha **Deploy from a branch**.
5. Em **Branch**, escolha `main` e a pasta `/ (root)`. Clique em **Save**.
6. Aguarde alguns minutos. O endereço será parecido com:
   `https://SEU-USUARIO.github.io/minha-rotina-2027/`
7. Abra esse endereço no **Safari do iPhone**.
8. Toque em **Compartilhar → Adicionar à Tela de Início → Adicionar**.
9. Abra pelo novo ícone. Depois do primeiro carregamento completo, o aplicativo também funciona offline.

## Atualizar depois

1. Substitua os arquivos alterados no repositório pelo site do GitHub.
2. No arquivo `sw.js`, aumente a versão em `CACHE_VERSION` (por exemplo, de `v2` para `v3`).
3. Aguarde a publicação do GitHub Pages e abra o aplicativo conectado à internet.
4. Feche e abra novamente para carregar a versão nova.

Atualizar o código **não apaga** os registros salvos no iPhone.

## Backup e troca de aparelho

> ⚠️ **Importante:** não apague o ícone da tela inicial sem exportar um backup
> antes — o iPhone pode apagar os dados junto com o ícone. E abra o aplicativo
> sempre pelo ícone: o link aberto no Safari guarda os dados em outro lugar,
> separados dos dados do ícone.

1. No aparelho antigo: **Evolução → Exportar backup**.
2. Guarde o arquivo JSON em local seguro (ele contém registros e fotos).
3. No aparelho novo, abra o aplicativo e use **Evolução → Importar backup**.
4. Confira se peso, fotos e registros apareceram.

## Estrutura

```text
index.html              tela principal
styles.css              visual, animações e temas claro/escuro
app.js                  regras, rotina, registros e retrospectivas
manifest.webmanifest    nome e ícones do aplicativo instalável
sw.js                   funcionamento offline
icons/                  ícones do iPhone e do Android
.nojekyll               arquivo técnico para o GitHub Pages
GUIA-PASSO-A-PASSO.md   guia completo para iniciantes
```

Não é necessário instalar programas nem executar comandos para publicar.
