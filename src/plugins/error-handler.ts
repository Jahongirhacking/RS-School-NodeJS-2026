import fp from "fastify-plugin";

export default fp(async (fastify) => {
  fastify.setErrorHandler((error, request, reply) => {
    fastify.log.error(error);

    reply.status(500).send({
      message: "Internal Server Error",
    });
  });

  fastify.setNotFoundHandler((req, reply) => {
    reply.status(404).send({
      message: "Route not found",
    });
  });
});
