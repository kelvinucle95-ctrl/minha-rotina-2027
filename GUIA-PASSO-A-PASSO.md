# Guia passo a passo: colocar o O Despertar no seu iPhone

> **Início da rotina:** segunda-feira, **28 de dezembro de 2026**. Antes disso, o aplicativo mostra a missão de preparação. Nos dias de treino (segunda, quarta e sexta), enquanto você não estiver matriculado, a missão é **treino em casa com peso do corpo**, valendo o mesmo XP. Quando se matricular, toque em **"Já me matriculei na academia"** no cartão do treino (ou marque a opção em **Evolução → Backup e ajustes**) e a missão passa a ser academia.

Este guia foi feito para quem **nunca usou o GitHub** e não quer saber de programação.
Você **não** vai precisar de terminal, comandos ou códigos digitados. É só clicar,
arrastar arquivos e seguir os passos na ordem. Reserve uns **20 minutos** com calma.

Se travar em algum passo, não se preocupe: no final há uma parte chamada
**“Se algo der errado”** com as soluções dos problemas mais comuns.

---

## Antes de começar: o que é cada coisa?

Vamos traduzir os nomes estranhos com comparações simples:

- **GitHub** — imagine um **armário na internet** onde você guarda pastas e arquivos.
  Programadores usam esse armário para guardar o código dos aplicativos. Você vai
  guardar os arquivos do seu aplicativo lá. É gratuito.

- **Repositório** — é **uma pasta dentro desse armário**. Você vai criar uma pasta
  chamada `minha-rotina-2027` e colocar os arquivos do aplicativo dentro dela.

- **GitHub Pages** — é um serviço gratuito do GitHub que **transforma aquela pasta
  em um site**, com um endereço que abre no navegador, igual a qualquer site.
  Pense assim: a pasta guardada no armário ganha uma “vitrine” com endereço próprio.

- **PWA** — é o tipo do seu aplicativo. Significa que ele é um site esperto que pode
  ser **instalado na tela inicial do iPhone**, com ícone próprio, abrindo em tela
  cheia como um aplicativo comum — e funcionando até sem internet depois de aberto
  pela primeira vez.

- **Safari** — o navegador que já vem no iPhone (o ícone azul com uma bússola).
  É importante usar ele, e não outro navegador, para o botão de instalar aparecer.

### O que você precisa ter em mãos

1. Um **computador** (é mais fácil arrastar os arquivos por ele). Se não tiver,
   dá para fazer pelo iPhone, mas é mais chato — o guia assume o computador.
2. O **arquivo ZIP** do aplicativo (`minha-rotina-2027-pwa.zip`), já **descompactado**
   em uma pasta no computador.
   - Para descompactar: clique duas vezes no ZIP (Mac) ou clique com o botão
     direito e escolha **Extrair tudo** (Windows).
   - Dentro da pasta você deve ver arquivos como `index.html`, `app.js`,
     `styles.css`, `icon.svg` e uma pasta chamada `icons`. Se estiver vendo isso, está certo.
3. Seu **iPhone** por perto, conectado à internet.

> **Sobre privacidade, antes de tudo:** o repositório será **público**, ou seja,
> qualquer pessoa pode ver os *arquivos do aplicativo* (o código). Não há nenhum
> dado seu nesses arquivos — nem endereço, nem nome de academia. Já os seus
> *registros* (peso, fotos, refeições, check-ins) ficam salvos **somente dentro
> do seu iPhone** e nunca vão para o GitHub.

---

## Parte 1 — Criar sua conta no GitHub

*Se você já tem conta no GitHub, pule para a Parte 2.*

1. No computador, abra o navegador e entre em **github.com**.
   - Você deve ver a página inicial do GitHub, com um botão **Sign up**
     (significa “criar conta”) no canto superior direito.
2. Clique em **Sign up**.
3. O GitHub vai pedir, um de cada vez:
   - **Email** — seu e-mail.
   - **Password** — crie uma senha forte e guarde bem.
   - **Username** — um nome de usuário, como um apelido. Escolha algo simples,
     sem espaços. **Anote esse nome**: ele vai fazer parte do endereço do seu
     aplicativo. Exemplo: se o nome for `kelvin2027`, o endereço será
     `kelvin2027.github.io/minha-rotina-2027`.
4. Responda à verificação de segurança (aquele quebra-cabeça para provar que você
   não é um robô) e clique para continuar.
5. O GitHub envia um **código de confirmação** para o seu e-mail. Abra o e-mail,
   copie o código e cole na página.
   - Não chegou? Olhe na caixa de spam/lixo eletrônico e aguarde alguns minutos.
6. Se aparecerem perguntas sobre como você pretende usar o GitHub, pode pular
   (**Skip**) ou responder qualquer opção. No fim, você chega à página inicial
   da sua conta, já conectado.

✅ **Você deve estar vendo:** a página inicial do GitHub com seu nome de usuário
no canto superior direito.

---

## Parte 2 — Criar a pasta do aplicativo (repositório)

1. No canto superior direito da página do GitHub, clique no botão **+**
   (sinal de mais).
2. No menu que abre, clique em **New repository** (significa “nova pasta/repositório”).
   - Atalho: você também pode entrar direto em **github.com/new**.
3. Na tela de criação, preencha assim:
   - **Repository name** (nome da pasta): digite exatamente
     `minha-rotina-2027`
     - Use só letras minúsculas, números e hífens. Sem espaços e sem acentos.
   - **Description** (descrição): pode deixar em branco.
   - **Public / Private**: deixe marcado **Public** (público).
     - Isso é necessário para o GitHub Pages gratuito funcionar.
     - Lembre: público é só o *código do aplicativo*, sem nenhum dado seu.
   - **NÃO marque** nenhuma caixinha de “Add a README file”, “.gitignore” ou
     “license”. Deixe tudo desmarcado, porque os arquivos já estão prontos.
4. Clique no botão verde **Create repository** (criar repositório).

✅ **Você deve estar vendo:** uma página nova, quase vazia, com o nome
`minha-rotina-2027` no topo e algumas instruções em inglês no meio.
Isso é normal — a pasta acabou de nascer e ainda está vazia.

---

## Parte 3 — Enviar os arquivos do aplicativo

Agora vamos colocar os arquivos dentro da pasta. É arrastar e soltar, sem comandos.

1. Na página do repositório vazio, procure no texto do meio um link chamado
   **uploading an existing file** (significa “enviar um arquivo existente”).
   Clique nele.
   - Não achou? Existe outro caminho: clique no botão **Add file** (adicionar
     arquivo), perto do topo da página, e depois em **Upload files**
     (enviar arquivos). Chega na mesma tela.
2. Você chega a uma tela com uma área grande tracejada escrito
   **“Drag files here to add them to your repository”**
   (arraste os arquivos aqui).
3. Abra, no computador, a **pasta descompactada** do aplicativo
   (aquela com `index.html`, `app.js`, `styles.css`, `icons` etc.).
4. Selecione **todo o conteúdo** da pasta:
   - Clique dentro da pasta e aperte **Ctrl+A** (Windows) ou **Cmd+A** (Mac).
   - **Importante:** selecione os arquivos e a pasta `icons` que estão *dentro*
     da pasta — e **não** a pasta inteira de fora. O arquivo `index.html` precisa
     ficar solto na raiz do repositório, senão o site não abre.
5. **Arraste** tudo de uma vez para a área tracejada da página do GitHub e solte.
6. Aguarde o envio terminar. Você verá a lista dos arquivos aparecendo na tela,
   incluindo os arquivos de dentro da pasta `icons`.
   - A pasta `icons` pode aparecer como vários arquivos `icons/icon-....png`.
     Isso está certo.
7. Role a página até embaixo. Há um campo **Commit changes** (confirmar alterações).
   Você pode deixar o texto como está.
8. Clique no botão verde **Commit changes**.

✅ **Você deve estar vendo:** a página do repositório agora listando os arquivos:
`index.html`, `app.js`, `styles.css`, `manifest.webmanifest`, `sw.js`,
`README.md`, `GUIA-PASSO-A-PASSO.md`, `.nojekyll` e a pasta `icons`.

> **Atenção a um detalhe:** se você não estiver vendo o arquivo `.nojekyll`,
> não se preocupe de imediato — em alguns computadores ele fica escondido por
> começar com ponto. Ele ajuda o GitHub Pages, mas o aplicativo funciona sem ele.
> Se quiser incluí-lo depois, veja a Parte 7.

---

## Parte 4 — Ligar o site (ativar o GitHub Pages)

Agora vamos transformar a pasta em site, com endereço próprio.

1. Na página do seu repositório, clique em **Settings** (configurações).
   - É uma aba na parte de cima da página, geralmente a última, com um ícone
     de engrenagem.
2. No menu do lado esquerdo da tela de configurações, procure e clique em
   **Pages**.
   - Fica na parte de baixo do menu, na seção “Code and automation”.
3. Na área **Build and deployment** (construção e publicação):
   - Em **Source** (fonte), escolha **Deploy from a branch**
     (publicar a partir de uma branch — pense em “branch” como a prateleira
     principal da pasta; o nome dela é `main`).
   - Logo abaixo, em **Branch**, escolha **`main`** no primeiro menu e
     **`/ (root)`** no segundo menu.
     - “root” significa a raiz, ou seja, os arquivos soltos na pasta principal —
       é onde está o seu `index.html`.
4. Clique em **Save** (salvar).
5. **Aguarde de 1 a 5 minutos.** O GitHub está preparando seu site.
   - Atualize a página de tempos em tempos (aperte **F5** ou o botão de recarregar).
6. Quando estiver pronto, no topo dessa mesma tela de **Settings → Pages**
   aparece uma caixa verde dizendo algo como:
   **“Your site is live at https://SEU-USUARIO.github.io/minha-rotina-2027/”**
   (seu site está no ar em...).
7. **Anote esse endereço** ou deixe a página aberta. Ele é o endereço do seu
   aplicativo. Troque `SEU-USUARIO` pelo nome que você escolheu na Parte 1.

✅ **Teste rápido no computador:** clique no endereço (ou cole no navegador).
Você deve ver o aplicativo **O Despertar** abrindo, com a missão de
preparação. Se abrir, a parte do GitHub está pronta. 🎉

---

## Parte 5 — Instalar no iPhone (ícone na tela inicial)

Agora pegue o iPhone. É aqui que ele vira “aplicativo de verdade” na sua tela.

1. Abra o **Safari** no iPhone (ícone azul com uma bússola).
   - Precisa ser o Safari. Em outros navegadores o botão de instalar pode
     não aparecer.
2. Toque na **barra de endereço** (em cima ou embaixo da tela, onde se digita
   o site) e digite o endereço do seu aplicativo, por exemplo:
   `seu-usuario.github.io/minha-rotina-2027`
   - Não precisa digitar `https://`, o Safari completa sozinho.
   - Confira se digitou o nome de usuário certinho, sem espaços.
3. Toque em **Ir** (ou **Acessar**) no teclado e aguarde o aplicativo carregar
   por completo.
   - Você deve ver a tela “O Despertar”, com a missão de preparação.
   - **Deixe carregar até o fim** e role a página um pouco. Isso guarda uma
     cópia do aplicativo no iPhone para ele funcionar sem internet depois.
4. Toque no botão **Compartilhar**.
   - É o ícone de um **quadrado com uma seta para cima**, na barra inferior
     do Safari (ou ao lado da barra de endereço, dependendo da versão do iOS).
5. Um menu sobe da parte de baixo da tela. **Role esse menu para cima**
   até encontrar a opção **Adicionar à Tela de Início**.
   - O ícone é um quadrado com um sinal de **+** dentro.
   - Se não encontrar de primeira, continue rolando: ela fica na parte de
     baixo da lista de opções.
6. Toque em **Adicionar à Tela de Início**.
7. Aparece uma telinha com o **ícone do aplicativo** e o nome **O Despertar**.
   - Se quiser, pode mudar o nome. Deixe como está para reconhecer fácil.
   - Se aparecer a opção **Abrir como App da Web**, deixe-a **ativada**
     (ligada, verdinha). É isso que faz ele abrir em tela cheia, como aplicativo.
8. Toque em **Adicionar**, no canto superior direito.

✅ **Você deve estar vendo:** de volta à tela inicial do iPhone, um **ícone novo**
preto com uma chama branca, chamado **O Despertar**.
Se não estiver na primeira tela, deslize para o lado: ele entra no fim da lista
de aplicativos.

### Abrir e usar

1. Toque no ícone **O Despertar** na tela inicial.
2. O aplicativo abre em **tela cheia**, sem a barra do Safari — igual a um
   aplicativo baixado da App Store.
3. Na primeira vez, toque no botão **?** no canto superior direito para ler o
   guia “Como funciona?” dentro do próprio aplicativo.
4. Faça sua primeira ação: marque um item da **missão de preparação** ou
   escreva **seu porquê**. Pronto, você começou. 💜

### Testar o modo offline (sem internet)

1. Com o aplicativo já aberto uma vez, feche-o (deslize para cima a partir da
   parte de baixo da tela).
2. Ative o **Modo Avião** no iPhone (deslize a tela para baixo a partir do
   canto superior direito e toque no ícone de avião).
3. Toque no ícone **O Despertar** e abra o aplicativo.
   - Ele deve abrir normalmente, com seus registros.
   - Você pode marcar tarefas, registrar refeições e peso sem internet.
     Tudo fica guardado no aparelho.
4. Desative o Modo Avião quando terminar o teste.

> **Observação honesta:** este tipo de aplicativo (PWA) não tem widget próprio
> na tela inicial do iPhone — o gadget de missão continua sendo o do Muse,
> se você quiser mantê-lo. O ícone novo abre o aplicativo completo com um toque.

---

## Parte 6 — Fazer backup dos seus registros

Seus registros vivem **somente no iPhone**. Se você trocar de aparelho ou
apagar o aplicativo, eles somem — a menos que você faça backup. É rápido:

> ⚠️ **Importante:** não apague o ícone da tela inicial sem exportar um backup
> antes — o iPhone pode apagar os dados junto com o ícone. E abra o aplicativo
> sempre pelo ícone: o link aberto no Safari guarda os dados em outro lugar,
> separados dos dados do ícone.

1. Abra o aplicativo e toque na aba **Evolução** (parte de baixo da tela).
2. Role até o cartão **Backup e ajustes**.
3. Toque em **Exportar backup**.
4. O iPhone pergunta onde guardar o arquivo. Escolha um lugar seguro, por
   exemplo **Arquivos → iCloud Drive**, ou envie para o seu próprio e-mail.
   - O arquivo se chama algo como `minha-rotina-2027-backup-2027-01-15.json`.
   - Ele contém seus registros e fotos. **Guarde como documento pessoal**:
     não compartilhe com outras pessoas.
5. Repita isso **uma vez por mês**, mais ou menos — por exemplo, ao ver sua
   retrospectiva mensal.

### Restaurar o backup (troca de iPhone ou reinstalação)

1. Instale o aplicativo no aparelho novo seguindo a **Parte 5**.
2. Abra o aplicativo, vá em **Evolução → Backup e ajustes**.
3. Toque em **Importar backup** e escolha o arquivo de backup guardado.
4. Confirme. Seus registros e fotos voltam para o aplicativo.

---

## Parte 7 — Atualizar o aplicativo no futuro

Se um dia você receber arquivos novos do aplicativo (uma melhoria, por exemplo),
o caminho é o mesmo da Parte 3:

1. No computador, entre no seu repositório no GitHub.
2. Clique em **Add file → Upload files**.
3. Arraste os arquivos novos. Se um arquivo já existir com o mesmo nome, o
   GitHub substitui pela versão nova.
4. Clique em **Commit changes**.
5. Aguarde alguns minutos e abra o aplicativo no iPhone **conectado à internet**.
6. Feche o aplicativo por completo e abra de novo. A versão nova aparece.

**Seus registros não são apagados ao atualizar.** Eles ficam no iPhone,
separados dos arquivos do GitHub.

> **Detalhe técnico simples:** para o iPhone perceber a novidade, o arquivo
> `sw.js` tem um número de versão (`minha-rotina-2027-v1`). Ao publicar uma
> atualização, esse número deve aumentar (v2, v3...). Se outra pessoa preparar
> os arquivos para você, ela já entrega isso pronto. Se for você mesmo
> editando, abra o `sw.js` no GitHub, clique no lápis de editar, troque o
> número e clique em **Commit changes**.

---

## Se algo der errado

### “Deu erro 404” / “Page not found” ao abrir o endereço

404 é o código de “página não encontrada”. Quase sempre é uma destas causas:

1. **Ainda está publicando.** Espere 5 minutos e tente de novo.
2. **Endereço digitado errado.** Confira o nome de usuário e o nome do
   repositório: `seu-usuario.github.io/minha-rotina-2027` — tudo minúsculo,
   com hífens, sem espaços.
3. **Arquivos dentro de uma pasta.** Se no repositório você vê uma única pasta
   (por exemplo `minha-rotina-2027-pwa`) e os arquivos estão dentro dela, o
   site não encontra o `index.html`. Solução: apague essa pasta do repositório
   e envie de novo seguindo a Parte 3, selecionando o **conteúdo** da pasta,
   não a pasta inteira.
   - Para apagar: abra a pasta no GitHub, abra um arquivo, clique no ícone de
     lixeira e confirme. Repita até esvaziar — ou, mais fácil, apague o
     repositório inteiro (**Settings →** role até o fim **→ Delete this
     repository**) e recomece da Parte 2. Leva 3 minutos e não perde nada,
     porque seus registros estão no iPhone, não no GitHub.
4. **Pages não foi ativado ou ficou na opção errada.** Volte em
   **Settings → Pages** e confira: **Source = Deploy from a branch**,
   **Branch = main**, pasta **`/ (root)`**, e clique em **Save** de novo.

### Não aparece “Adicionar à Tela de Início”

1. Confira se você está no **Safari** (ícone da bússola), e não em outro
   navegador ou dentro de outro aplicativo.
2. Confira se o aplicativo **carregou por completo** antes de tocar em
   Compartilhar.
3. No menu de compartilhar, **role para cima** — a opção fica mais abaixo na
   lista e é fácil passar batido.
4. Atualize o iOS se estiver muito antigo: **Ajustes → Geral → Atualização
   de Software**.

### O ícone não apareceu na tela inicial

1. Deslize as telas para o lado até a última: aplicativos novos entram no fim.
2. Deslize o dedo para baixo no meio da tela inicial e digite **O Despertar**
   na busca. Se aparecer, ele foi instalado — pressione e segure o resultado
   para arrastar para onde quiser.
3. Se não aparecer na busca, repita a Parte 5 com calma, garantindo tocar em
   **Adicionar** no final.

### O aplicativo abre, mas parece uma versão antiga

O iPhone guarda uma cópia para funcionar offline; às vezes ele demora a trocar.

1. Conecte-se à internet (Wi-Fi de preferência).
2. Abra o aplicativo, espere alguns segundos e feche por completo
   (deslize para cima e, na tela de aplicativos abertos, arraste o cartão do
   O Despertar para cima).
3. Abra de novo. Normalmente já vem a versão nova.
4. Se persistir por mais de um dia, abra o endereço do aplicativo no Safari,
   recarregue a página algumas vezes e depois abra pelo ícone.

### Apaguei o ícone sem querer. Perdi meus registros?

Cuidado: apagar o **ícone** da tela inicial **pode apagar os registros junto**,
porque o iPhone guarda os dados ligados àquele ícone. Por isso, **nunca apague
o ícone sem exportar um backup antes** (Parte 6). Se já apagou, reinstale o
ícone seguindo a Parte 5 e confira; se os registros não estiverem lá, restaure
pelo backup. E abra sempre pelo ícone: o link aberto no Safari guarda os dados
em outro lugar, separados dos dados do ícone.

### Troquei de iPhone. E agora?

Instale pelo mesmo endereço (Parte 5) e importe seu último backup (Parte 6).
O endereço do aplicativo continua o mesmo, porque ele mora no seu GitHub.

### Esqueci a senha do GitHub

Na tela de entrada do github.com, clique em **Forgot password?**
(esqueci a senha) e siga as instruções enviadas ao seu e-mail.
Seu aplicativo continua funcionando no iPhone mesmo sem você entrar no GitHub —
a conta só é necessária para publicar atualizações.

---

## Resumo de bolso

1. Conta no **github.com** → criar repositório **`minha-rotina-2027`** (público).
2. **Add file → Upload files** → arrastar o **conteúdo** da pasta → **Commit changes**.
3. **Settings → Pages** → **Deploy from a branch** → `main` + `/ (root)` → **Save**.
4. Esperar aparecer **“Your site is live at ...”**.
5. No iPhone, abrir o endereço no **Safari** → **Compartilhar** →
   **Adicionar à Tela de Início** → **Adicionar**.
6. Abrir pelo ícone, testar offline e fazer backup todo mês em
   **Evolução → Exportar backup**.

Pronto. Agora é só manter a constância — um dia de cada vez, sem culpa. 💜


---

## Depois de instalar: as 4 abas do aplicativo

- **Hoje** — missão do dia com porcentagem, seu nível e XP, rotina passo a passo, o cartão compacto "Cuidados do dia" (água em litros, sono, alongamento e prática de persuasão), alimentação com marcação de proteína e check-in. No domingo aparece também a revisão semanal.
- **Missões** — missões diárias e semanais que rendem XP, a revisão semanal e seu histórico, o sono recente, o livro que você está lendo (total de páginas e quantas já leu), o mapa da semana, seu progresso e os troféus.
- **Diário** — um espaço rápido para anotar coisas do dia a dia. Dá para buscar, editar e excluir anotações.
- **Evolução** — sua ficha de personagem (nome, idade, altura, peso e características), peso e medidas, fotos de progresso, retrospectiva para publicar e o backup.

Tudo continua salvo somente no seu iPhone. Faça o backup de vez em quando em **Evolução → Exportar backup**.
