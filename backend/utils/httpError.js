// An error whose message is safe to show to the client.
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Send HttpErrors as they are; log anything else and return a generic message.
const fail = (res, err, fallback) => {
  if (err instanceof HttpError) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }
  console.error(err);
  return res.status(500).json({ success: false, message: fallback });
};

module.exports = { HttpError, fail };
