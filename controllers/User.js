const User = require("../models/User")
const { sanitizeUser } = require("../utils/SanitizeUser")
const jwt = require('jsonwebtoken')

exports.getById = async (req, res) => {
    try {
        // Lấy token từ cookie (được set khi login)
        const token = req.cookies && req.cookies.token
        if (!token) {
            return res.status(401).json({ message: 'Token missing, please login again' })
        }

        // Xác thực token
        let decoded
        try {
            decoded = jwt.verify(token, process.env.SECRET_KEY)
        } catch (err) {
            console.log(err)
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({ message: 'Token expired, please login again' })
            }
            return res.status(401).json({ message: 'Invalid Token, please login again' })
        }

        // Lấy id từ payload token
        const userId = decoded._id || decoded.id || decoded.userId
        if (!userId) {
            return res.status(401).json({ message: 'Invalid token payload' })
        }

        // Lấy user theo id trong token
        const user = await User.findById(userId)
        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }
        const userObj = user.toObject()
        delete userObj.password // Xoá trường password trước khi gửi về client

        res.status(200).json({ message: 'Get user success', data: userObj })
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error getting your details, please try again later' })
    }
}
exports.updateById = async (req, res) => {
    try {
        // Lấy token từ cookie
        const token = req.cookies && req.cookies.token
        if (!token) {
            return res.status(401).json({ message: 'Token missing, please login again' })
        }

        // Xác thực token
        let decoded
        try {
            decoded = jwt.verify(token, process.env.SECRET_KEY)
        } catch (err) {
            console.log(err)
            if (err && err.name === 'TokenExpiredError') {
                return res.status(401).json({ message: 'Token expired, please login again' })
            }
            return res.status(401).json({ message: 'Invalid Token, please login again' })
        }

        // Lấy id user từ payload token (sử dụng id này để update)
        const tokenUserId = decoded._id || decoded.id || decoded.userId
        if (!tokenUserId) {
            return res.status(401).json({ message: 'Invalid token payload' })
        }

        // Không cho phép update các trường nhạy cảm
        if (req.body) {
            if (req.body.password) delete req.body.password
            if (req.body.email) delete req.body.email
            if (typeof req.body.isAdmin !== 'undefined') delete req.body.isAdmin
            if (req.body._id) delete req.body._id
        }

        // Cập nhật user dựa trên id lấy từ token
        const updatedDoc = await User.findByIdAndUpdate(tokenUserId, req.body, { new: true, runValidators: true })
        if (!updatedDoc) return res.status(404).json({ message: 'User not found' })

        const updated = updatedDoc.toObject()
        delete updated.password

        res.status(200).json({ message: 'Update success' })

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error updating your details, please try again later' })
    }
}
exports.getAll = async (req, res) => {
    try {
        const users = await User.find({}).select('-password')
        const sanitizedUsers = users.map(user => sanitizeUser(user))
        res.status(200).json({
            message: 'Get list user success',
            users: sanitizedUsers,
            total: users.length
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error getting users, please try again later' })
    }
}