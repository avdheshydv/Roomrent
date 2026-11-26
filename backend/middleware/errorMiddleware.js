// 404 Not Found Middleware
// const notFound = (req, res, next) => {
//   res.status(404).json({
//     success: false,
//     message: `Route not found: ${req.method} ${req.originalUrl}`,
//   });
// };

// // Global Error Handler Middleware
// const errorHandler = (err, req, res, next) => {
//   // Handle invalid JSON body syntax errors from body-parser
//   if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
//     return res.status(400).json({
//       success: false,
//       message: "Malformed or unexpected JSON in request body. If sending a GET request, set Body to 'none' in Postman.",
//     });
//   }

//   const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
//   res.status(statusCode).json({
//     success: false,
//     message: err.message || "Internal Server Error",
//     stack: process.env.NODE_ENV === "production" ? null : err.stack,
//   });
// };

// module.exports = {
//   notFound,
//   errorHandler,
// };

const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// Global Error Handler Middleware
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || "Internal Server Error";

  // 1. Handle invalid JSON body syntax errors from body-parser
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    message =
      "Malformed or unexpected JSON in request body. If sending a GET request, set Body to 'none' in Postman.";
  }

  // 2. Handle Multer File Upload Errors (e.g. >5MB file or >5 images)
  if (err.name === "MulterError") {
    statusCode = 400;
    message = `Image Upload Error: ${err.message}`;
  }

  // 3. Handle Mongoose Invalid ObjectId (CastError)
  if (err.name === "CastError") {
    statusCode = 404;
    message = `Resource not found with id: ${err.value}`;
  }

  // 4. Handle Mongoose Duplicate Key Error (e.g. Duplicate Email)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate value entered for '${field}', please use another value`;
  }

  // 5. Handle Mongoose Validation Error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
  }

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

module.exports = {
  notFound,
  errorHandler,
};