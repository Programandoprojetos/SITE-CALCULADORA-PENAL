# Calculadora Penal

Calculadora web para penas e multas em servidores de GTA Roleplay. O projeto usa Vite, Firebase Authentication e Cloud Firestore.

## Estrutura

- `index.html`: interface da calculadora.
- `js/app.js`: interação, cálculo, resumo e controles de edição.
- `js/crime-data.js`: tabela inicial de infrações.
- `js/rules-store.js`: camada de persistência; hoje usa armazenamento local quando Firebase não está configurado e Firestore quando as variáveis estão preenchidas.
- `assets/bpm-emblem.png`: brasão.
- `firestore.rules`: leitura pública das regras e gravação restrita ao e-mail administrador.

## Configurar o Firebase

1. Crie um projeto Firebase e cadastre um app Web.
2. Em Authentication, habilite o provedor Google.
3. Crie o banco Cloud Firestore.
4. Copie `.env.example` para `.env.local` e preencha os valores do app Web e o e-mail Google responsável.
5. Substitua `SUBSTITUA_PELO_EMAIL_ADMIN` em `firestore.rules` pelo mesmo e-mail administrador.
6. Publique as regras com o Firebase CLI: `npx firebase-tools deploy --only firestore:rules --project SEU_PROJECT_ID`.
7. No Firebase Authentication, adicione o domínio publicado na Vercel aos domínios autorizados.

Com Firebase configurado, todos podem consultar e usar a tabela. Só o e-mail administrador autenticado pode ver os controles de edição; o Firestore também bloqueia gravações de outras contas pelas regras de segurança.

## Publicar na Vercel

1. Envie o repositório ao GitHub.
2. Importe-o na Vercel. A detecção do Vite configura `npm run build` e `dist`.
3. Cadastre na Vercel as mesmas variáveis de `.env.local`, usando os nomes `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` e `VITE_ADMIN_EMAIL`.
4. Faça novo deploy após cadastrar as variáveis.

O arquivo `.env.local` é ignorado pelo Git. Nunca publique senhas ou chaves privadas. Os valores de configuração do app Web Firebase são usados no cliente; as permissões dos dados são aplicadas pelas regras do Firestore.

## Desenvolvimento local

```sh
npm install
npm run dev
```

Sem configuração Firebase, a página usa dados iniciais e mantém alterações apenas no navegador local. Configure Firebase antes de publicar para compartilhar a tabela entre todos.
