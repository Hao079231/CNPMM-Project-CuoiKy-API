const Product = require("../models/Product")
const User = require("../models/User")
const Brand = require("../models/Brand")
const Category = require("../models/Category")

function escapeRegExp(string = '') {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

exports.create = async (req, res) => {
    try {
        // Yêu cầu account admin (route nên dùng middleware verifyAdmin để thiết lập req.user)
        if (!req.user || req.user.isAdmin !== true) {
            return res.status(403).json({ message: 'Admin privilege required to create product' })
        }

        const { title, brand, category } = req.body
        const incomingStock = Number(req.body.stock) || 0

        if (!title || !title.toString().trim()) {
            return res.status(400).json({ message: 'Product title is required' })
        }

        // Nếu brand được cung cấp -> kiểm tra tồn tại
        if (brand) {
            const brandExists = await Brand.findById(brand)
            if (!brandExists) return res.status(400).json({ message: 'Brand not found' })
        } else {
            return res.status(400).json({ message: 'Brand is required' })
        }

        // Nếu category được cung cấp -> kiểm tra tồn tại
        if (category) {
            const categoryExists = await Category.findById(category)
            if (!categoryExists) return res.status(400).json({ message: 'Category not found' })
        } else {
            return res.status(400).json({ message: 'Category is required' })
        }

        // Kiểm tra product theo title
        const existing = await Product.findOne({
            title: { $regex: `^${escapeRegExp(title.toString().trim())}$`, $options: 'i' }
        })

        if (existing) {
            // Nếu tồn tại: cộng stock
            if (incomingStock > 0) {
                const updated = await Product.findByIdAndUpdate(
                    existing._id,
                    { $inc: { stock: incomingStock } },
                    { new: true }
                ).populate('brand').populate('category')
                return res.status(200).json({ message: 'Existing product stock updated', data: updated })
            } else {
                return res.status(200).json({ message: 'Product already exists', data: existing })
            }
        }

        // Nếu chưa tồn tại -> tạo mới
        const toCreate = {
            ...req.body,
            stock: incomingStock
        }
        const created = new Product(toCreate)
        await created.save()

        const result = await Product.findById(created._id).populate('brand').populate('category')
        return res.status(200).json({ message: 'Create product success' })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: 'Error adding product, please try again later' })
    }
}

exports.getAll = async (req, res) => {
    try {
        const filter = {}
        const sort = {}
        let skip = 0
        let limit = 0

        if (req.query.brand) {
            filter.brand = { $in: req.query.brand }
        }

        if (req.query.category) {
            filter.category = { $in: req.query.category }
        }

        if (req.query.user) {
            filter['isDeleted'] = false
        }

        if (req.query.sort) {
            sort[req.query.sort] = req.query.order ? req.query.order === 'asc' ? 1 : -1 : 1
        }

        if (req.query.page && req.query.limit) {

            const pageSize = req.query.limit
            const page = req.query.page

            skip = pageSize * (page - 1)
            limit = pageSize
        }

        const totalDocs = await Product.find(filter).sort(sort).populate("brand").countDocuments().exec()
        const results = await Product.find(filter).sort(sort).populate("brand").skip(skip).limit(limit).exec()

        res.set("X-Total-Count", totalDocs)

        res.status(200).json(results)

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error fetching products, please try again later' })
    }
};

exports.getById = async (req, res) => {
    try {
        const { id } = req.params
        const result = await Product.findById(id).populate("brand").populate("category")
        res.status(200).json(result)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error getting product details, please try again later' })
    }
}

exports.updateById = async (req, res) => {
    try {
        const { id } = req.params
        const updated = await Product.findByIdAndUpdate(id, req.body, { new: true })
        res.status(200).json(updated)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error updating product, please try again later' })
    }
}

exports.undeleteById = async (req, res) => {
    try {
        const { id } = req.params
        const unDeleted = await Product.findByIdAndUpdate(id, { isDeleted: false }, { new: true }).populate('brand')
        res.status(200).json(unDeleted)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error restoring product, please try again later' })
    }
}

exports.deleteById = async (req, res) => {
    try {
        const { id } = req.params
        const deleted = await Product.findByIdAndUpdate(id, { isDeleted: true }, { new: true }).populate("brand")
        res.status(200).json(deleted)
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error deleting product, please try again later' })
    }
}


