import Fastify from "fastify";
import app from "./app";

const server = Fastify({ logger: true });

server.register(app);

const start = async () => {
  try {
    const port = Number(process.env.PORT) || 4000;
    await server.listen({ port });
    console.log(`Server running on ${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
};

start();
