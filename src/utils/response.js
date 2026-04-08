export const successResponse = (res, data, status = 200) => {
  return res.status(status).json({
    success: true,
    data,
  });
};

export const errorResponse = (res, message, status = 400, errors = null) => {
  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(status).json(response);
};

export const paginatedResponse = (res, data, pagination, status = 200) => {
  return res.status(status).json({
    success: true,
    data,
    pagination,
  });
};

export const createdResponse = (res, data, message = 'Created successfully') => {
  return res.status(201).json({
    success: true,
    message,
    data,
  });
};

export const updatedResponse = (res, data, message = 'Updated successfully') => {
  return res.status(200).json({
    success: true,
    message,
    data,
  });
};

export const deletedResponse = (res, message = 'Deleted successfully') => {
  return res.status(200).json({
    success: true,
    message,
  });
};

export const notFoundResponse = (res, message = 'Resource not found') => {
  return res.status(404).json({
    success: false,
    message,
  });
};

export const unauthorizedResponse = (res, message = 'Unauthorized') => {
  return res.status(401).json({
    success: false,
    message,
  });
};

export const forbiddenResponse = (res, message = 'Forbidden') => {
  return res.status(403).json({
    success: false,
    message,
  });
};

export const serverErrorResponse = (res, message = 'Internal server error') => {
  return res.status(500).json({
    success: false,
    message,
  });
};
