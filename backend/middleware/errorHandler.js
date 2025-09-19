const errorHandler = (error, req, res, next) => {
    console.log('❌ Error:', error);

    if (error.code === 'AUTH_FAILED') {
        return res.status(error.status || 401).json({
            message: error.message,
            code: error.code,
        });
    } 
    else if (error.code === 'NO_BAGS_REMAINING') {
        return res.status(error.status || 403).json({
            message: error.message,
            code: error.code,
        });
    } 
    else if (error.code === 'INACTIVE') {
        return res.status(error.status || 403).json({
            message: error.message,
            code: error.code,
        });
    }
    else if (error.code === 'PANTRY_ELIGIBILITY') {
        return res.status(error.status || 403).json({
            message: error.message,
            code: error.code,
        });
    }

    // Fallback for unknown errors
    return res.status(error.status || 500).json({
        message: error.message || 'Internal Server Error',
        code: error.code || 'INTERNAL_SERVER_ERROR',
    });
}

export default errorHandler;
