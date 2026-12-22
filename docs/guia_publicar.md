Aqui está o passo a passo direto para publicar o **CanteiroMAS** no GitHub + Vercel e incorporar no Google Sites.

### Passo 1: Subir o projeto para o GitHub

No terminal do VS Code, dentro da pasta `canteiro-mas`:

```bash
git init
git add .
git commit -m "feat: versão inicial do CanteiroMAS - Canteiro Multiagente 3D"

```

1. No GitHub, crie um repositório novo (ex.: `canteiro-mas`) e **não** marque a opção de criar `README` ou `.gitignore`.
2. Copie os comandos que o GitHub exibir e rode no terminal:
```bash
git branch -M main
git remote add origin https://github.com/HilarioGouveia/canteiro-mas.git
git push -u origin main

```



*(Dica: certifique-se de que a pasta `node_modules` não vai subir — se precisar, crie um arquivo `.gitignore` na raiz com a linha `node_modules` e `dist` antes do `git add .`.)*

---

### Passo 2: Publicar na Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login com sua conta do **GitHub**.
2. Clique em **Add New… → Project**.
3. Selecione o repositório `prumoai-3d` e clique em **Import**.
4. A Vercel detecta automaticamente que é um projeto **Vite**:
* **Framework Preset:** `Vite`
* **Build Command:** `npm run build`
* **Output Directory:** `dist`


5. Clique em **Deploy**. Em cerca de 1 minuto ela vai gerar o link público (ex.: `[https://prumoai-3d.vercel.app](https://prumoai-3d.vercel.app)`).

---

### Passo 3: Incorporar no Google Sites

1. Abra o seu site no **Google Sites**.
2. No menu lateral direito, vá em **Inserir → Incorporar**.
3. Na aba **Por URL**, cole o link gerado pela Vercel (`[https://prumoai-3d.vercel.app](https://prumoai-3d.vercel.app)`).
4. Escolha **Página inteira** (ou ajuste a largura/altura manualmente para ocupar bem a tela — recomendado pelo menos `600px` de altura para o 3D e os controles ficarem confortáveis).
5. Clique em **Inserir** e depois em **Publicar**.

---

Depois de publicado, qualquer melhoria que você fizer no VS Code (como refinar avatares ou adicionar novos botões) atualiza o Google Sites automaticamente assim que você rodar `git add . && git commit -m "..." && git push`.