import Fastify from "fastify";
import app from "../src/app";

export async function buildApp() {
  const server = Fastify();

  await server.register(app);
  await server.ready();

  return server;
}
