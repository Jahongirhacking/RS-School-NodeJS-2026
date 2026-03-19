import { FastifyPluginAsync } from "fastify";
import { productService } from "../services/product.service";
import { productSchema } from "../schemas/product.schema";

const routes: FastifyPluginAsync = async (fastify) => {
  // GET all
  fastify.get("/api/products", async () => {
    return await productService.getAll();
  });

  // GET by id
  fastify.get("/api/products/:id", async (req, reply) => {
    try {
      const { id } = req.params as any;
      return await productService.getById(id);
    } catch (err: any) {
      if (err.message === "INVALID_ID")
        return reply.status(400).send({ message: "Invalid productId" });

      if (err.message === "NOT_FOUND")
        return reply.status(404).send({ message: "Product not found" });

      throw err;
    }
  });

  // POST
  fastify.post("/api/products", async (req, reply) => {
    try {
      const parsed = productSchema.parse(req.body);
      const product = await productService.create(parsed);

      return reply.status(201).send(product);
    } catch (err: any) {
      return reply.status(400).send({ message: err.message });
    }
  });

  // PUT
  fastify.put("/api/products/:id", async (req, reply) => {
    try {
      const { id } = req.params as any;
      const parsed = productSchema.parse(req.body);

      return await productService.update(id, parsed);
    } catch (err: any) {
      if (err.message === "INVALID_ID")
        return reply.status(400).send({ message: "Invalid productId" });

      if (err.message === "NOT_FOUND")
        return reply.status(404).send({ message: "Product not found" });

      return reply.status(400).send({ message: err.message });
    }
  });

  // DELETE
  fastify.delete("/api/products/:id", async (req, reply) => {
    try {
      const { id } = req.params as any;

      await productService.delete(id);
      return reply.status(204).send();
    } catch (err: any) {
      if (err.message === "INVALID_ID")
        return reply.status(400).send({ message: "Invalid productId" });

      if (err.message === "NOT_FOUND")
        return reply.status(404).send({ message: "Product not found" });

      throw err;
    }
  });
};

export default routes;
