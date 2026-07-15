// Entidad de dominio. 

export type EstadoPago = "pendiente" | "cobrado" | "fallido" | "reembolsado";

export class Pago {
  readonly id: string;
  readonly monto: number;
  readonly moneda: string;
  estado: EstadoPago;
  idTransaccionExterna: string | null;
  mensajeError: string | null;

  constructor(params: { id: string; monto: number; moneda?: string | undefined }) {
    if (params.monto <= 0) {
      throw new Error("El monto del pago debe ser mayor a cero.");
    }

    this.id = params.id;
    this.monto = params.monto;
    this.moneda = params.moneda ?? "PEN";
    this.estado = "pendiente";
    this.idTransaccionExterna = null;
    this.mensajeError = null;
  }

  marcarComoCobrado(idTransaccionExterna: string): void {
    this.estado = "cobrado";
    this.idTransaccionExterna = idTransaccionExterna;
  }

  marcarComoFallido(mensaje: string): void {
    this.estado = "fallido";
    this.mensajeError = mensaje;
  }

  marcarComoReembolsado(): void {
    if (this.estado !== "cobrado") {
      throw new Error("Solo se puede reembolsar un pago que fue cobrado exitosamente.");
    }
    this.estado = "reembolsado";
  }
}