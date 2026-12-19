export function validateBody(schema) {
  return (request, response, next) => {
    const result = schema.safeParse(request.body);

    if (!result.success) {
      return response.status(400).json({
        message: 'Please check the highlighted fields.',
        errors: result.error.flatten().fieldErrors,
      });
    }

    request.validatedBody = result.data;
    return next();
  };
}
