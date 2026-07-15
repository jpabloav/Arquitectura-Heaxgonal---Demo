import "dotenv/config";
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { CobrarReservaUseCase } from "./src/application/CobrarReservaUseCase.js";
import { StripeAdapter } from "./src/infrastructure/adapters/StripeAdapter.js";

const rl = createInterface({ input: stdin, output: stdout });

async function pausar(mensaje: string): Promise<void> {
  await rl.question(`\n${mensaje} (presiona ENTER para continuar) `);
}

async function main() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("Falta STRIPE_SECRET_KEY en el archivo .env");
  }

  // El caso de uso solo conoce el puerto (PasarelaDePagoPort).
  // Aquí es donde se decide, en un único lugar, qué adaptador concreto se usa.
  const pasarela = new StripeAdapter(secretKey);
  const cobrarReserva = new CobrarReservaUseCase(pasarela);

  await pausar("Listo para ejecutar el Escenario 1: Cobro exitoso.");
  console.log("=== Escenario 1: Cobro exitoso ===");
  const pagoExitoso = await cobrarReserva.ejecutar({
    idPago: randomUUID(),
    monto: 150.0,
    moneda: "PEN",
    metodoPago: "pm_card_visa", // método de prueba de Stripe: siempre aprueba
  });
  console.log(pagoExitoso);

  await pausar("Listo para ejecutar el Escenario 2: Cobro rechazado.");
  console.log("=== Escenario 2: Cobro rechazado (tarjeta declinada) ===");
  const pagoFallido = await cobrarReserva.ejecutar({
    idPago: randomUUID(),
    monto: 80.0,
    moneda: "PEN",
    metodoPago: "pm_card_visa_chargeDeclined", // método de prueba de Stripe: siempre rechaza
  });
  console.log(pagoFallido);

  if (pagoExitoso.estado === "cobrado" && pagoExitoso.idTransaccionExterna) {
    await pausar("Listo para ejecutar el Escenario 3: Reembolso del cobro exitoso.");
    console.log("=== Escenario 3: Reembolso del cobro exitoso ===");
    await pasarela.reembolsar(pagoExitoso.idTransaccionExterna);
    pagoExitoso.marcarComoReembolsado();
    console.log(pagoExitoso);
  }

  rl.close();
}

main()
  .catch((error) => {
    console.error("Error ejecutando el demo:", error);
    process.exit(1);
  })
  .finally(() => {
    rl.close();
  });