export const cookiesOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 24, 
}

export const setAuthCookies = (res, token) => {
    res.cookie("token", token, cookiesOptions);
};

export const clearAuthCookie = (res) => {
    res.clearCookie("token", {
        httpOnly: true, 
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
    });
};