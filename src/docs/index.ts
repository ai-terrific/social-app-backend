import swaggerJSDoc from "swagger-jsdoc";

export const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.1.0",
    info: {
      title: "Social App API with Swagger",
      version: "0.1.0",
      description:
        "This is a API docs for Social App made with Express and documented with Swagger",
      license: {
        name: "MIT",
        url: "https://spdx.org/licenses/MIT.html",
      },
      contact: {
        name: "Harry",
        url: "https://logrocket.com",
        email: "harry.tech2026@oulook.com",
      },
    },
    servers: [
      {
        url: "http://localhost:8001",
      },
    ],
  },
  apis: ["./src/routes/*.ts"],
};

export const swaggerSpec = swaggerJSDoc(options);
