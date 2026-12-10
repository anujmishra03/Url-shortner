
const mongoose = require("mongoose");

const urlSchema = new mongoose.Schema({
    originalUrl: {
        type: String,
        required: true
    },

    shortCode: {
        type: String,
        required: true,
        unique: true
    },

    clicks: {
        type: Number,
        default: 0
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Compound index for efficient sorting and pagination
urlSchema.index({
    createdAt: -1,
    _id: -1
});

const Url = mongoose.model("Url", urlSchema);

module.exports = Url;
