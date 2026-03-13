import type { Server } from "socket.io";

type SocketGlobal = typeof globalThis & {
  io?: Server;
};

export function emitDashboardEvent(eventName: string, payload: unknown) {
  const io = (globalThis as SocketGlobal).io;

  if (!io) {
    return;
  }

  io.to("dashboard").emit(eventName, payload);
}