import jwt from 'jsonwebtoken'

export const signAuthtoken = (user) => {
    return jwt.sign(
        { 
            id:user._id.toString(), 
            role: user.role}, 
            process.env.JWT_SECRET, 
            { expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        }
    );
};