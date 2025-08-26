import Ajv from "ajv";

declare global {
  namespace Cypress {
    interface Chainable {
      validateSchema(schema: object, data: unknown): Chainable<void>;
    }
  }
}

Cypress.Commands.add("validateSchema", (schema: object, data: unknown) => {
  const ajv = new Ajv({ allErrors: true });
  const validate = ajv.compile(schema);
  const valid = validate(data);
  if (!valid) {
    throw new Error("Schema validation failed:\n" + ajv.errorsText(validate.errors, { separator: "\n" }));
  }
});
