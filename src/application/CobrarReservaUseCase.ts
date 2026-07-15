import { Pago } from "../domain/entities/Pago.js";
import type { PasarelaDePagoPort } from "../domain/ports/PasarelaDePagoPort.js";

// Caso de uso (Application Service). Orquesta el dominio y depende únicamente de la interfaz del puerto de salida (PasarelaDePagoPort).

export class CobrarReservaUseCase {
  constructor(private readonly pasarela: PasarelaDePagoPort) {}

  async ejecutar(params: { idPago: string; monto: number; metodoPago: string; moneda?: string }): Promise<Pago> {
    const pago = new Pago({ id: params.idPago, monto: params.monto, moneda: params.moneda });

    const resultado = await this.pasarela.cobrar(pago.monto, pago.moneda, params.metodoPago);

    if (resultado.exitoso && resultado.idTransaccionExterna) {
      pago.marcarComoCobrado(resultado.idTransaccionExterna);
    } else {
      pago.marcarComoFallido(resultado.mensaje);
    }

    return pago;
  }
}