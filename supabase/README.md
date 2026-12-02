# Supabase · o que configurar no painel (etapa 1)

Projeto: **kitprecocerto** (`https://pebwsvukbwyalkdrxkbj.supabase.co`)

## 1. Criar as tabelas
1. Menu da esquerda > **SQL Editor** > **New query**.
2. Cole todo o conteúdo de `001_base.sql` e clique em **Run**.
3. Pode rodar de novo sem problema: o script não apaga nada e não mexe na tabela `leads`.

Cria `perfis`, `servicos`, `compras` e `eventos`, todas com RLS (cada conta só vê os próprios dados).
O app não consegue mudar `plano` nem `pack_canva`: só o webhook da Kiwify (etapa 5) muda.

## 2. Login por código
**Authentication > Sign In / Providers > Email**
- Email: **ligado**
- Confirm email: **ligado**
- Email OTP length: **6**
- Email OTP expiration: **3600** segundos (1 hora)

**Authentication > Emails > Templates**: troque o texto dos modelos **Confirm signup** e **Magic Link** pelo abaixo.
Assunto: `Seu código do Preço Certo Unhas: {{ .Token }}`

```html
<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;color:#22131a">
  <h2 style="color:#4a1028">Seu código de acesso</h2>
  <p>Digite este código no app Preço Certo Unhas:</p>
  <p style="font-size:32px;font-weight:bold;letter-spacing:6px;color:#4a1028">{{ .Token }}</p>
  <p style="color:#6c5560;font-size:13px">O código vale por 1 hora. Se você não pediu, ignore este e-mail.</p>
</div>
```

O primeiro acesso de uma pessoa usa o modelo **Confirm signup**; os seguintes usam **Magic Link**. Por isso os dois.

## 3. Endereços
**Authentication > URL Configuration**
- Site URL: `https://kitprecocerto.com.br/app/`
- Redirect URLs: `https://kitprecocerto.com.br/app/`

## 4. E-mail (antes do lançamento)
O e-mail padrão do Supabase manda poucos e-mails por hora: serve para testar, não para lançar.
Antes da etapa 6: criar conta no Brevo, autenticar o domínio `kitprecocerto.com.br` (SPF e DKIM) e ligar em
**Project Settings > Authentication > SMTP Settings**.

## Chaves
- `app/js/config.js` usa a **publishable key**. Ela é pública por natureza.
- A chave **secret / service_role** nunca vai para o site nem para o GitHub. Ela só será usada no webhook (etapa 5).
