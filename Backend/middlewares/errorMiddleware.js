const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    // Handle malformed JSON
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON format."
        });
    }

    // Handle oversized request bodies
    if (err.type === "entity.too.large") {
        return res.status(413).json({
            message: "Request body is too large."
        });
    }

    // Server-side error logging
    console.error({
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.path,
        error: err.message,
        stack: err.stack
    });

    return res.status(500).json({
        message: "Internal server error"
    });
};

module.exports = errorHandler;