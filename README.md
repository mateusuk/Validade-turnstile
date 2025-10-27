# 🚀 Backend Turnstile Validation

Backend simples em Node.js/Express para validar tokens do Cloudflare Turnstile.

---

## 📦 **O que está incluído**

- ✅ Servidor Express.js
- ✅ Validação de Turnstile com API do Cloudflare
- ✅ CORS configurável
- ✅ Logging detalhado
- ✅ Endpoints para Login e Demo

---

## 🛠️ **Instalação Local**

```bash
# 1. Entre na pasta
cd backend-validade

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas chaves

# 4. Inicie o servidor
npm start

# OU para desenvolvimento com auto-reload:
npm run dev
```

O servidor estará rodando em: `http://localhost:3002`

---

## 🌐 **Endpoints Disponíveis**

### **GET /health**
Verifica se o servidor está funcionando.

```bash
curl http://localhost:3002/health
```

**Resposta:**
```json
{
  "status": "ok",
  "timestamp": "2025-10-27T17:30:00.000Z",
  "uptime": 123.45
}
```

---

### **POST /validate-login**
Valida o token do Turnstile para login.

```bash
curl -X POST http://localhost:3002/validate-login \
  -H "Content-Type: application/json" \
  -d '{"turnstileToken": "SEU_TOKEN_AQUI"}'
```

**Resposta de Sucesso:**
```json
{
  "success": true,
  "message": "Turnstile verification successful",
  "hostname": "sparkify.co.uk",
  "challenge_ts": "2025-10-27T17:30:00.000Z"
}
```

**Resposta de Erro:**
```json
{
  "success": false,
  "error": "Turnstile verification failed",
  "details": ["invalid-input-response"]
}
```

---

### **POST /validate-demo**
Valida o token do Turnstile para formulário de demo.

```bash
curl -X POST http://localhost:3002/validate-demo \
  -H "Content-Type: application/json" \
  -d '{"turnstileToken": "SEU_TOKEN_AQUI"}'
```

---

## 🚂 **Deploy no Railway**

### **Método 1: Deploy direto via CLI**

```bash
# 1. Instale o Railway CLI
npm install -g @railway/cli

# 2. Login no Railway
railway login

# 3. Entre na pasta do backend
cd backend-validade

# 4. Inicialize o projeto
railway init

# 5. Adicione as variáveis de ambiente
railway variables set CLOUDFLARE_TURNSTILE_SECRET_KEY=0x4AAAAAAB88Q3xpEWFPn4HsQxYztDVQATs
railway variables set ALLOWED_ORIGINS=https://sparkify.co.uk
railway variables set NODE_ENV=production
railway variables set PORT=3002

# 6. Faça o deploy
railway up
```

---

### **Método 2: Deploy via GitHub**

1. **Crie um repositório no GitHub** com a pasta `backend-validade`
2. **Vá para [Railway.app](https://railway.app)**
3. **Clique em "New Project"**
4. **Selecione "Deploy from GitHub repo"**
5. **Escolha seu repositório**
6. **Adicione as variáveis de ambiente:**
   - `CLOUDFLARE_TURNSTILE_SECRET_KEY=0x4AAAAAAB88Q3xpEWFPn4HsQxYztDVQATs`
   - `ALLOWED_ORIGINS=https://sparkify.co.uk`
   - `NODE_ENV=production`
   - `PORT=3002`
7. **Deploy automático!**

---

### **Método 3: Deploy via Dashboard (mais fácil!)**

1. **Acesse [Railway.app](https://railway.app)** e faça login
2. **Clique em "New Project"** → **"Empty Project"**
3. **Clique em "Deploy from GitHub"**
4. **Ou clique em "Create Service"** → **"GitHub"**
5. **Conecte seu repositório**
6. **Configure as variáveis de ambiente** na aba "Variables":
   ```
   CLOUDFLARE_TURNSTILE_SECRET_KEY=0x4AAAAAAB88Q3xpEWFPn4HsQxYztDVQATs
   ALLOWED_ORIGINS=https://sparkify.co.uk
   NODE_ENV=production
   ```
7. **Railway detecta automaticamente** que é um projeto Node.js
8. **Deploy completo!** 🎉

---

## 🔗 **Configurar Frontend**

Após o deploy, você receberá uma URL do Railway (ex: `https://backend-validade-production.up.railway.app`)

**Atualize o frontend para usar essa URL:**

```javascript
// src/components/auth/Login.js
const verifyResponse = await fetch('https://SEU-BACKEND.up.railway.app/validate-login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ turnstileToken })
});
```

---

## 🔐 **Variáveis de Ambiente Necessárias**

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `PORT` | Porta do servidor | `3002` |
| `CLOUDFLARE_TURNSTILE_SECRET_KEY` | Secret Key do Cloudflare | `0x4AAAAAAB88Q3xpEWFPn4HsQxYztDVQATs` |
| `ALLOWED_ORIGINS` | Origens permitidas (CORS) | `https://sparkify.co.uk` |
| `NODE_ENV` | Ambiente | `production` |

---

## 🧪 **Testar Localmente**

```bash
# 1. Inicie o servidor
npm start

# 2. Em outro terminal, teste o health check
curl http://localhost:3002/health

# 3. Teste a validação (você precisa de um token real do Turnstile)
curl -X POST http://localhost:3002/validate-login \
  -H "Content-Type: application/json" \
  -d '{"turnstileToken": "TOKEN_DO_FRONTEND"}'
```

---

## 📊 **Logs**

O servidor imprime logs detalhados:

```
🚀 ═══════════════════════════════════════════════════
🚀 Backend Turnstile Validation Server
🚀 ═══════════════════════════════════════════════════
🌍 Server running on port 3002
📍 Environment: production
🔑 Secret Key configured: ✅ Yes
🌐 CORS Origins: https://sparkify.co.uk
```

---

## 🐛 **Troubleshooting**

### **Erro: `CLOUDFLARE_TURNSTILE_SECRET_KEY não configurada`**
- ✅ Verifique se o arquivo `.env` existe
- ✅ Verifique se a variável está escrita corretamente

### **Erro: `invalid-input-secret`**
- ✅ Verifique se a Secret Key está correta no Cloudflare Dashboard
- ✅ Certifique-se de que a Site Key e Secret Key são do mesmo widget

### **Erro: `CORS error`**
- ✅ Adicione a origem do frontend em `ALLOWED_ORIGINS`
- ✅ Exemplo: `ALLOWED_ORIGINS=https://sparkify.co.uk,http://localhost:3000`

---

## 📝 **Estrutura do Projeto**

```
backend-validade/
├── server.js           # Servidor Express principal
├── package.json        # Dependências
├── .env               # Variáveis de ambiente (NÃO COMMITAR!)
├── .env.example       # Exemplo de variáveis
└── README.md          # Este arquivo
```

---

## ✅ **Checklist de Deploy**

- [ ] Instalar dependências (`npm install`)
- [ ] Configurar `.env` com Secret Key
- [ ] Testar localmente (`npm start`)
- [ ] Criar projeto no Railway
- [ ] Configurar variáveis de ambiente no Railway
- [ ] Fazer deploy
- [ ] Testar endpoint `/health`
- [ ] Atualizar URL no frontend
- [ ] Testar login completo

---

## 🎉 **Pronto!**

Seu backend de validação do Turnstile está configurado e pronto para deploy no Railway!

**Dúvidas?** Verifique os logs do servidor para debug detalhado.

