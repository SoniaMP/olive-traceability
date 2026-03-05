# Plan: Adaptar proyecto Traza para trazabilidad de aceitunas envasadas

## Contexto

Proyecto TFM de trazabilidad industrial en Solana. El proyecto base tiene roles, tokens y transferencias genéricas. Necesitamos adaptarlo para aceitunas envasadas añadiendo **procesos industriales** y **certificaciones**, y renombrando la UI al dominio del aceite.

Cadena: `Agricultor → Envasadora → Distribuidor → Cliente`

---

## Fase 1: Refactorizar `lib.rs` (385 LOC → módulos)

Extraer cada instrucción + struct de cuentas a `instructions/`:

| Archivo nuevo | Contenido |
|---|---|
| `instructions/mod.rs` | Re-exports |
| `instructions/initialize.rs` | `handler()` + `Initialize` struct |
| `instructions/register_role.rs` | `handler()` + `RegisterRole` struct |
| `instructions/validate_role.rs` | `handler()` + `ValidateRole` struct |
| `instructions/create_token.rs` | `handler()` + `CreateToken` struct |
| `instructions/initiate_transfer.rs` | `handler()` + `InitiateTransfer` struct |
| `instructions/accept_transfer.rs` | `handler()` + `AcceptTransfer` struct |

`lib.rs` queda ~40 LOC con `declare_id!`, módulos, y funciones delegadas.

---

## Fase 2: Nuevo state on-chain

### 2.1 Añadir campos a `TraceToken` (`state/trace_token.rs`)
- `process_count: u16`
- `certificate_count: u16`
- Actualizar `LEN` (+4 bytes)

### 2.2 Crear `state/process.rs`
```
Process { token_mint, process_type, operator, location, input_quantity, output_quantity, metadata, timestamp, bump }
```
- Seeds: `["process", token_mint, process_count.to_le_bytes()]`
- Max lengths: process_type=64, location=64, metadata=128

### 2.3 Crear `state/certificate.rs`
```
Certificate { token_mint, cert_type, issuer, document_hash, issued_date, expiry_date, status, bump }
CertificateStatus { Valid, Expired, Revoked }
```
- Seeds: `["certificate", token_mint, certificate_count.to_le_bytes()]`
- Max lengths: cert_type=64, issuer=64, document_hash=64

### 2.4 Actualizar `state/mod.rs` con los nuevos módulos

---

## Fase 3: Nuevas instrucciones

### 3.1 `instructions/record_process.rs`
- Solo **Factory** puede llamar
- Valida lengths de strings
- Incrementa `trace_token.process_count`
- Cuentas: trace_token (mut), process (init), role_registry, operator (signer)

### 3.2 `instructions/issue_certificate.rs`
- **Authority** o **Factory** pueden llamar
- Incrementa `trace_token.certificate_count`
- Cuentas: trace_token (mut), certificate (init), program_config, role_registry, issuer_wallet (signer)

### 3.3 `instructions/revoke_certificate.rs`
- Solo **Authority**
- Cambia `status` a `Revoked`
- Cuentas: program_config, certificate (mut), authority (signer)

---

## Fase 4: Nuevos errores (`error.rs`)

Añadir: `ProcessTypeTooLong`, `LocationTooLong`, `ProcessMetadataTooLong`, `CertTypeTooLong`, `IssuerTooLong`, `DocumentHashTooLong`, `UnauthorizedCertificateIssuer`, `CertificateAlreadyRevoked`, `InvalidExpiryDate`

---

## Fase 5: Build + IDL

1. `anchor build` en `traza/`
2. Copiar `target/idl/traza.json` → `web/types/traza.json`
3. Copiar `target/types/traza.ts` → `web/types/traza.ts`
4. Reiniciar validator con `--reset` (las cuentas antiguas no tendrán los campos nuevos)

---

## Fase 6: Frontend — PDAs e instrucciones

### 6.1 Añadir a `lib/utils/pda.ts`
- `getProcessPDA(tokenMint, processIndex)` — usa `Buffer.writeUInt16LE`
- `getCertificatePDA(tokenMint, certIndex)` — mismo patrón

### 6.2 Dividir `lib/solana/instructions.ts` (215 LOC) en directorio:
| Archivo | Funciones |
|---|---|
| `instructions/index.ts` | Re-exports |
| `instructions/role.ts` | registerRole, validateRole, initializeProgram |
| `instructions/token.ts` | createToken |
| `instructions/transfer.ts` | initiateTransfer, acceptTransfer |
| `instructions/process.ts` | **recordProcess** (nuevo) |
| `instructions/certificate.ts` | **issueCertificate, revokeCertificate** (nuevos) |

---

## Fase 7: Frontend — Hooks nuevos

- `lib/hooks/useProcesses.ts` — fetch procesos por tokenMint
- `lib/hooks/useCertificates.ts` — fetch certificados por tokenMint

---

## Fase 8: Frontend — Renombrar labels

| Dónde | Cambio |
|---|---|
| `Sidebar.tsx` | Producer→Agricultor, Factory→Envasadora, Retailer→Distribuidor, Consumer→Cliente |
| `register-role/page.tsx` | Labels, descripciones y capabilities en español/oliva |
| `lib/utils/format.ts` | `formatRole()` con nombres en español |
| `app/page.tsx` | Landing: "Trazabilidad de Aceitunas", cadena oliva, dividir en componentes landing/ |
| Sidebar nav | Añadir "Procesos" y "Certificados" al menú de Factory |

---

## Fase 9: Frontend — Páginas nuevas de Envasadora

### 9.1 `dashboard/factory/processes/page.tsx`
- Form: select token, tipo proceso (Recepción/Selección/Lavado/Curado/Envasado/Etiquetado/Empaquetado), ubicación, cantidades, metadata
- Lista de procesos del token seleccionado

### 9.2 `dashboard/factory/certificates/page.tsx`
- Form: select token, tipo cert (Calidad/Orgánico/ISO/DOP), emisor, hash documento, fecha expiración
- Lista de certificados, botón revocar si es authority

### 9.3 Componentes nuevos
- `components/process/ProcessCard.tsx`, `ProcessForm.tsx`
- `components/certificate/CertificateCard.tsx`, `CertificateForm.tsx`

### 9.4 Actualizar `dashboard/factory/page.tsx` con accesos rápidos a procesos y certificados

---

## Fase 10: Tests

- `traza/tests/traza.ts`: tests para record_process, issue_certificate, revoke_certificate
- Verificar que process_count/certificate_count incrementan correctamente
- Verificar que los tests existentes siguen pasando tras el refactor

---

## Riesgos / Notas

1. **u16 PDA bytes**: Rust usa `to_le_bytes()`, TS debe usar `writeUInt16LE` — mismo byte order
2. **IDL type indices**: El frontend actual hardcodea índices de tipos del IDL (`types[3]`, `types[5]`). Al añadir nuevos tipos se desplazan — hay que auditar y corregir
3. **Cuentas existentes**: Tras añadir campos a TraceToken, reiniciar el validator con `--reset`

## Verificación

1. `anchor build` compila sin errores
2. `anchor test` pasa (tests existentes + nuevos)
3. `npm run build` en web/ compila sin errores
4. Flujo completo en navegador: inicializar → registrar roles → crear lote → registrar procesos → emitir certificado → transferir → verificar trazabilidad
