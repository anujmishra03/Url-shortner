
const mongoose = require("mongoose");

const urlSchema = new mongoose.Schema(
    {
        originalUrl: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        shortCode: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        clicks: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

// Efficient sorting and pagination
urlSchema.index({
    createdAt: -1,
    _id: -1
});

const Url = mongoose.model("Url", urlSchema);

module.exports = Url;
