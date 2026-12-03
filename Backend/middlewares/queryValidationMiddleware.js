const validateQuery = (schema) => {
    return (req, res, next) => {

        const { error, value } = schema.validate(
            req.query,
            {
                abortEarly: false
            }
        );

        if (error) {
            return res.status(400).json({
                message: "Invalid query parameters",
                errors: error.details.map(
                    detail => detail.message
                )
            });
        }

        req.validatedQuery = value;

        next();
    };
};

module.exports = validateQuery;