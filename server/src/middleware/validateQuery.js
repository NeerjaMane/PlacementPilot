export function validateQuery(schema) {
  return (request, response, next) => {
    const result = schema.safeParse(request.query);

    if (!result.success) {
      return response.status(400).json({
        message: 'Please check the search filters.',
        errors: result.error.flatten().fieldErrors,
      });
    }

    request.validatedQuery = result.data;
    return next();
  };
}
