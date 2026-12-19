import mongoose from 'mongoose';

export function validateObjectId(parameterName) {
  return (request, response, next) => {
    if (!mongoose.isValidObjectId(request.params[parameterName])) {
      return response.status(400).json({ message: 'A valid record ID is required.' });
    }
    return next();
  };
}
