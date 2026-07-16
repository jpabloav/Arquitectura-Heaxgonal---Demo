import "dotenv/config";
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { CobrarReservaUseCase } from "./src/application/CobrarReservaUseCase.js";
import { StripeAdapter } from "./src/infrastructure/adapters/StripeAdapter.js";
import { AdaptadorSimuladoAdapter } from "./src/infrastructure/adapters/AdaptadorSimuladoAdapter.js";
import type { PasarelaDePagoPort } from "./src/domain/ports/PasarelaDePagoPort.js";

const rl = createInterface({ input: stdin, output: stdout });

async function pausar(mensaje: string): Promise<void> {
  await rl.question(`\n${mensaje} (presiona ENTER para continuar) `);
}

async function ejecutarConProveedor(nombreProveedor: string, pasarela: PasarelaDePagoPort, metodoExitoso: string, metodoRechazo: string) {
  const cobrarReserva = new CobrarReservaUseCase(pasarela);

  console.log(`\n--- Proveedor: ${nombreProveedor} ---`);

  console.log(`\n=== Cobro exitoso (${nombreProveedor}) ===`);
  const pagoExitoso = await cobrarReserva.ejecutar({
    idPago: randomUUID(),
    monto: 150.0,
    moneda: "PEN",
    metodoPago: metodoExitoso,
  });
  console.log(pagoExitoso);

  console.log(`\n=== Cobro rechazado (${nombreProveedor}) ===`);
  const pagoFallido = await cobrarReserva.ejecutar({
    idPago: randomUUID(),
    monto: 80.0,
    moneda: "PEN",
    metodoPago: metodoRechazo,
  });
  console.log(pagoFallido);

  if (pagoExitoso.estado === "cobrado" && pagoExitoso.idTransaccionExterna) {
    console.log(`\n=== Reembolso (${nombreProveedor}) ===`);
    await pasarela.reembolsar(pagoExitoso.idTransaccionExterna);
    pagoExitoso.marcarComoReembolsado();
    console.log(pagoExitoso);
  }
}

async function main() {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) throw new Error("Falta STRIPE_SECRET_KEY en el archivo .env");

  await pausar("Listo para ejecutar el flujo con Stripe.");
  await ejecutarConProveedor("Stripe", new StripeAdapter(stripeKey), "pm_card_visa", "pm_card_visa_chargeDeclined");

  await pausar("Listo para CAMBIAR DE PROVEEDOR: (corre con el Proveedor Simulado ).");
  await ejecutarConProveedor("Proveedor Simulado", new AdaptadorSimuladoAdapter(), "tarjeta_valida", "tarjeta_rechazada");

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