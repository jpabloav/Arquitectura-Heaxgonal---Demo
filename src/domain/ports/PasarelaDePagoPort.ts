// Puerto de salida (Driven Port).

export interface ResultadoCobro {
  exitoso: boolean;
  idTransaccionExterna: string | null;
  mensaje: string;
}

export interface PasarelaDePagoPort {
  cobrar(monto: number, moneda: string, metodoPago: string): Promise<ResultadoCobro>;
  reembolsar(idTransaccionExterna: string): Promise<void>;
}