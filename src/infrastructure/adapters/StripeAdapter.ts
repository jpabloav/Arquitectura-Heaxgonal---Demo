import Stripe from "stripe";
import type { PasarelaDePagoPort, ResultadoCobro } from "../../domain/ports/PasarelaDePagoPort.js";

// Adaptador de salida (Driven Adapter). 

export class StripeAdapter implements PasarelaDePagoPort {
  private readonly stripe: Stripe;

  constructor(secretKey: string) {
    this.stripe = new Stripe(secretKey);
  }

  async cobrar(monto: number, moneda: string, metodoPago: string): Promise<ResultadoCobro> {
    try {
      // Stripe espera el monto en la unidad más pequeña de la moneda (centavos).
      const montoEnCentavos = Math.round(monto * 100);

      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: montoEnCentavos,
        currency: moneda.toLowerCase(),
        payment_method: metodoPago, // ej: "pm_card_visa" (método de prueba de Stripe)
        confirm: true,
        automatic_payment_methods: {
          enabled: true,
          allow_redirects: "never",
        },
      });

      if (paymentIntent.status === "succeeded") {
        return {
          exitoso: true,
          idTransaccionExterna: paymentIntent.id,
          mensaje: "Cobro procesado exitosamente.",
        };
      }

      return {
        exitoso: false,
        idTransaccionExterna: paymentIntent.id,
        mensaje: `El cobro no se completó. Estado: ${paymentIntent.status}`,
      };
    } catch (error) {
      const mensaje = error instanceof Stripe.errors.StripeError ? error.message : "Error desconocido al procesar el cobro.";
      return {
        exitoso: false,
        idTransaccionExterna: null,
        mensaje,
      };
    }
  }

  async reembolsar(idTransaccionExterna: string): Promise<void> {
    await this.stripe.refunds.create({ payment_intent: idTransaccionExterna });
  }
}