# Arquitectura-Heaxgonal---Demo

Demo individual — Tópicos en Arquitectura de Software (ARQUI261, Grupo 7)
Aplicado al Módulo 4 — Pagos del proyecto **DriveShare**.

Este demo muestra el caso de uso **"Cobrar Reserva"** implementado con Arquitectura Hexagonal: el dominio (reglas de negocio) está completamente aislado del proveedor de pago concreto (Stripe, en modo sandbox).

---

## Estructura del Proyecto

```
demo-hexagonal-pagos/
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   │   └── Pago.ts                  # Entidad + reglas de negocio, sin dependencias externas
│   │   └── ports/
│   │       └── PasarelaDePagoPort.ts    # Contrato abstracto (puerto de salida)
│   ├── application/
│   │   └── CobrarReservaUseCase.ts      # Orquesta el dominio, solo conoce el puerto
│   └── infrastructure/
│       └── adapters/
│           └── StripeAdapter.ts         # Única pieza que conoce la API de Stripe
├── main.ts                              # Punto de entrada del demo
├── .env.example
├── package.json
└── tsconfig.json
```

`domain/` y `application/` no importan nada de `infrastructure/`. La dependencia va siempre hacia adentro, nunca al revés.

---

## Requisitos

- Node.js v18 o superior
- Cuenta de [Stripe](https://dashboard.stripe.com/register) (modo test)

---

## Instalación

```bash
git clone https://github.com/jpabloav/Arquitectura-Heaxgonal---Demo.git
cd Arquitectura-Heaxgonal---Demo
npm install
```

## Configuración

1. Copia `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```
2. En el [Dashboard de Stripe](https://dashboard.stripe.com), confirma que estás en **Test mode** y ve a **Developers → API keys**.
3. Copia la **Clave secreta** (`sk_test_...`) y pégala en `.env`:
   ```env
   STRIPE_SECRET_KEY=sk_test_tu_llave_aqui
   ```

---

## Ejecutar el Demo

```bash
npm run start
```

Esto ejecuta tres escenarios contra el sandbox real de Stripe:

| Escenario | Método de prueba usado | Resultado esperado |
|---|---|---|
| 1. Cobro exitoso | `pm_card_visa` | `estado: "cobrado"` con `idTransaccionExterna` |
| 2. Cobro rechazado | `pm_card_visa_chargeDeclined` | `estado: "fallido"` con `mensajeError` |
| 3. Reembolso | — (sobre el pago del escenario 1) | `estado: "reembolsado"` |

No se procesa dinero real en ningún caso — todas las tarjetas usadas son tarjetas de prueba oficiales de Stripe.


## Referencias

- Desarrollo conceptual y consideraciones técnicas: ver anexo individual en el informe del grupo.
- Alistair Cockburn, *Hexagonal Architecture* (2005).
