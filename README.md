# Servitech

Ordens de serviço com acompanhamento público por link.

```bash
npm install
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
npx prisma migrate dev --name init   # cria a primeira migration; versione a pasta
npm run db:seed
npm run dev
```

Demonstração (só desenvolvimento), senha `demo12345`: `dono1@demo.local`, `dono2@demo.local`, `atendente@demo.local`.

`APP_URL` define o endereço dos links. Um endereço localhost não funciona para clientes em outros dispositivos.

## Ainda não implementado
Gestão de etapas, vínculo de atendentes pelo painel, script de criação de empresa e seletor testado com usuário em duas empresas.
