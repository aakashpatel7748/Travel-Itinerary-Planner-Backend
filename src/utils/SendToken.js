// Generate JWT and send response with cookie
export const sendToken = async (user, statusCode, res) => {
    const token = await user.getJwtToken();

    // Cookie options
    const options = {
        expires: new Date(
            Date.now() + (process.env.COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000
        ),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === "production"
                ? "none"
                : "lax"
    };

    res.status(statusCode)
        .cookie('token', token, options)
        .json({
            success: true,
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
            }
        });
};
