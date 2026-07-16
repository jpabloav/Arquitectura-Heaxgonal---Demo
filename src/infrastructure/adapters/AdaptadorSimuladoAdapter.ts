import { randomUUID } from "node:crypto";
import type { PasarelaDePagoPort, ResultadoCobro } from "../../domain/ports/PasarelaDePagoPort.js";

// Adaptador de salida (Driven Adapter) simulado — representa un "segundo proveedor de pago"
// sin depender de ninguna API externa real. Implementa el mismo puerto que StripeAdapter,
// demostrando que el dominio y el caso de uso no cambian al intercambiar el adaptador.

export class AdaptadorSimuladoAdapter implements PasarelaDePagoPort {
  private readonly metodosQueRechazan = ["tarjeta_rechazada", "fondos_insuficientes"];

  async cobrar(monto: number, moneda: string, metodoPago: string): Promise<ResultadoCobro> {
    await new Promise((resolve) => setTimeout(resolve, 400));

    if (this.metodosQueRechazan.includes(metodoPago)) {
      return {
        exitoso: false,
        idTransaccionExterna: null,
        mensaje: `Pago rechazado por el proveedor simulado (método: ${metodoPago}).`,
      };
    }

    const idTransaccionExterna = `sim_${randomUUID()}`;
    return {
      exitoso: true,
      idTransaccionExterna,
      mensaje: `Cobro de ${monto} ${moneda} procesado exitosamente por el proveedor simulado.`,
    };
  }

  async reembolsar(idTransaccionExterna: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    console.log(`[Proveedor Simulado] Reembolso procesado para la transacción ${idTransaccionExterna}.`);
  }
}