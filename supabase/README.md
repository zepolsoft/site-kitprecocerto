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

**Por enquanto (sem SMTP próprio):** o Supabase manda o e-mail padrão, com um **link** de acesso.
O app já aceita esse link: tocar nele faz o login. Não precisa mudar nada.

**Depois de ligar o Brevo (SMTP próprio)**, os modelos ficam editáveis. Aí troque os modelos
**Confirm sign up** e **Magic link or OTP** pelo texto abaixo, para o e-mail trazer também o código.
Assunto: `Seu código do Preço Certo Unhas: {{ .Token }}`

```html
<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;color:#22131a">
  <h2 style="color:#4a1028">Seu acesso ao Preço Certo Unhas</h2>
  <p>Toque no botão para entrar:</p>
  <p><a href="{{ .ConfirmationURL }}" style="background:#6d1a3c;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;display:inline-block">Entrar no app</a></p>
  <p>Ou digite este código no app:</p>
  <p style="font-size:32px;font-weight:bold;letter-spacing:6px;color:#4a1028">{{ .Token }}</p>
  <p style="color:#6c5560;font-size:13px">Vale por 1 hora. Se você não pediu, ignore este e-mail.</p>
</div>
```

O primeiro acesso de uma pessoa usa o modelo **Confirm sign up**; os seguintes usam **Magic link or OTP**. Por isso os dois.

## 3. Endereços
**Authentication > URL Configuration**
- Site URL: `https://kitprecocerto.com.br/app/`
- Redirect URLs (adicione os dois):
  - `https://kitprecocerto.com.br/app/`
  - `http://localhost:8000/app/` (para testar no seu computador)

## 4. E-mail (antes do lançamento)
O e-mail padrão do Supabase manda poucos e-mails por hora: serve para testar, não para lançar.
Antes da etapa 6: criar conta no Brevo, autenticar o domínio `kitprecocerto.com.br` (SPF e DKIM) e ligar em
**Project Settings > Authentication > SMTP Settings**.

## Chaves
- `app/js/config.js` usa a **publishable key**. Ela é pública por natureza.
- A chave **secret / service_role** nunca vai para o site nem para o GitHub. Ela só será usada no webhook (etapa 5).

## 002 — Estúdio de artes (rodar uma vez)

No SQL Editor, cole e rode `supabase/002_estudio.sql`. Ele:
- cria `servicos.grupo` (o grupo do serviço na tabela de preços) e preenche os serviços que já existem pelo nome;
- cria `perfis.arte` (as escolhas do estúdio: modelo, cor, formato, o que aparece), com limite de tamanho;
- libera o app para editar só essa coluna nova.

As fotos e o logo NÃO vão para o banco: ficam no aparelho da usuária.

## 003 — Ferramentas PRO (rodar uma vez)

Rode `supabase/003_ferramentas.sql`. Ele cria `perfis.ferramentas` (plano de reajuste, avisos, desconto e meta).
Para testar o PRO na sua conta, rode no SQL Editor (com o seu e-mail):

    update public.perfis set plano = 'pro' where email = 'seu@email.com';

Para voltar ao grátis: troque `'pro'` por `'gratis'`.

## 004 — Segurança (rodar uma vez)

Rode `supabase/004_seguranca.sql`. Ele liga o RLS na tabela antiga `leads` (fecha a leitura pela chave pública).
A última consulta lista tabelas sem RLS: deve vir vazia. Depois, envie um teste no formulário do site antigo e confira se o lead chegou.
