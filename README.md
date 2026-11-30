# Credora: Pasaporte de Habilidades Verificado en Solana

Proyecto de hackathon (Dev3Pack). Plataforma donde instituciones, universidades, bootcamps y hackathons emiten credenciales de habilidades verificables. Cada credencial se registra como un hash en Solana, y un servicio de IA mejora la descripción y extrae las habilidades clave para construir un perfil profesional verificable.

## Funcionalidades

- **Emisión de credenciales**: el emisor conecta su wallet, completa los datos del logro, genera la descripción con IA y firma el registro en Solana Devnet.
- **Verificación pública**: cualquier persona puede comprobar en `/verify/[id]` la autenticidad, el emisor y el estado de una credencial.
- **Pasaporte de habilidades**: perfil público en `/passport/[wallet]` con las credenciales verificadas de una persona.
- **Panel del emisor**: gestión de credenciales emitidas en `/issuer/dashboard`.
- Conexión con las wallets Phantom, Backpack y Solflare.

## Tecnologías

- Next.js 16, React 19 y TypeScript
- Tailwind CSS 4 y componentes de estilo shadcn/ui
- Solana Devnet, `@solana/web3.js` y Wallet Adapter
- Programa en Rust con Anchor (`anchor/programs/credora_registry`) con las instrucciones `issue_credential` y `revoke_credential`
- Supabase (PostgreSQL) para los metadatos
- OpenAI o Groq para la generación con IA

## Estructura

```text
app/          Páginas y rutas API de Next.js (ai, credentials, hash, issuers)
components/   Componentes de interfaz
lib/          Integraciones con Solana, Anchor, Supabase e IA
anchor/       Programa de Solana en Rust
supabase/     Esquema y migraciones de la base de datos
```

## Configuración

1. Copia `.env.local.example` a `.env.local` y completa las variables de Solana, Supabase, el proveedor de IA y la URL de la aplicación.
2. Crea las tablas en Supabase con `supabase/schema.sql`. La documentación de la base de datos está en `supabase/DATABASE.md`.
3. Despliega el programa de Anchor en Devnet y registra su ID en `NEXT_PUBLIC_PROGRAM_ID` y en `anchor/Anchor.toml`. Pendiente: el repositorio no documenta los pasos de despliegue del programa.

## Ejecución

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:3000`.

La propuesta completa del proyecto, en inglés, está en `READMECREDORAIDEA.md`.
