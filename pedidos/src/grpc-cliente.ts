import path from "node:path"
import * as grpc from "@grpc/grpc-js"
import * as protoLoader from "@grpc/proto-loader"

const INVENTARIO_GRPC = process.env.INVENTARIO_GRPC ?? "localhost:50051";

const definicion = protoLoader.loadSync(path.join(__dirname, "../proto/pedidos.proto"),
    {
        keepCase: true,
        defaults: true,
    });

const paquete = grpc.loadPackageDefinition(definicion) as any;

const cliente = new paquete.inventario.Inventario(
    INVENTARIO_GRPC,
    grpc.credentials.createInsecure()
);

export interface SolicitudReserva {
    sku: string;
    cantidad: number;
}

export interface Reserva {
    sku: string;
    reservado: number;
    restante: number;
}

export function reservar(solicitud: SolicitudReserva, timeoutMs: number): Promise<Reserva> {
    return new Promise((resolve, reject) => {
        cliente.reservar(
            solicitud,
            { deadline: Date.now() + timeoutMs },
            (error: grpc.ServiceError | null, respuesta: Reserva) => {
                if (error) reject(error);
                else resolve(respuesta);
            }
        );
    });
}
