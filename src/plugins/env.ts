import fp from "fastify-plugin";
import dotenv from "dotenv";

export default fp(async (fastify) => {
  dotenv.config();

  const PORT = process.env.PORT;

  if (!PORT) {
    throw new Error("PORT is not defined in .env");
  }

  fastify.decorate("config", {
    PORT: Number(PORT),
  });
});
