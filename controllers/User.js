const User = require("../models/User")
const { sanitizeUser } = require("../utils/SanitizeUser")

exports.getById = async (req, res) => {
    try {
        const { id } = req.params
        const result = (await User.findById(id)).toObject()
        delete result.password
        res.status(200).json(result)

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error getting your details, please try again later' })
    }
}
exports.updateById = async (req, res) => {
    try {
        const { id } = req.params
        const updated = (await User.findByIdAndUpdate(id, req.body, { new: true })).toObject()
        delete updated.password
        res.status(200).json(updated)

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error getting your details, please try again later' })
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