const {redisClient} = require("../config/redis");
const { nanoid } = require("nanoid");
const Url = require("../models/Url");

// 1. Create short URL
const createShortUrl = async (req, res) => {
    try {
        const { url } = req.body;

        // Check if URL is provided
        if (!url) {
            return res.status(400).json({
                message: "URL is required"
            });
        }

        // Validate URL
        let parsedUrl;

        try {
            parsedUrl = new URL(url);
        } catch {
            return res.status(400).json({
                message: "Invalid URL"
            });
        }

        // Allow only HTTP and HTTPS
        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                message: "Only HTTP and HTTPS URLs are allowed"
            });
        }

        // Generate unique short code
        let savedUrl;

        for (let attempt = 0; attempt < 5; attempt++) {
            const shortCode = nanoid(6);

            try {
                savedUrl = await Url.create({
                    originalUrl: parsedUrl.toString(),
                    shortCode
                });

                break;
            } catch (error) {
                // Retry only if short code already exists
                if (error.code !== 11000) {
                    throw error;
                }
            }
        }

        if (!savedUrl) {
            return res.status(503).json({
                message: "Could not generate a unique short code"
            });
        }

        const shortUrl =
            `${process.env.BASE_URL}/${savedUrl.shortCode}`;

        return res.status(201).json({
            message: "Short URL created successfully",
            originalUrl: savedUrl.originalUrl,
            shortCode: savedUrl.shortCode,
            shortUrl
        });

    } catch (error) {
        console.error("Create URL Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// 2. Redirect to original URL
const redirectUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const cacheKey = `url:${shortCode}`;

        // 1. Check Redis cache
        let originalUrl = await redisClient.get(cacheKey);

        if (originalUrl) {
            console.log("CACHE HIT");

            // Keep click tracking accurate
            await Url.updateOne(
                { shortCode },
                { $inc: { clicks: 1 } }
            );

            return res.redirect(302, originalUrl);
        }

        console.log("CACHE MISS");

        // 2. Fetch from MongoDB and increment clicks
        const urlData = await Url.findOneAndUpdate(
            { shortCode },
            { $inc: { clicks: 1 } },
            { returnDocument: "after" }
        );

        if (!urlData) {
            return res.status(404).json({
                message: "Short URL not found"
            });
        }

        originalUrl = urlData.originalUrl;

        // 3. Store in Redis for one hour
        await redisClient.set(
            cacheKey,
            originalUrl,
            { ex: 3600 }
        );
        // 4. Redirect
        return res.redirect(302, originalUrl);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// 3. Get statistics for one URL
const getUrlStats = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const urlData = await Url.findOne({ shortCode })
            .select("originalUrl shortCode clicks createdAt");

        if (!urlData) {
            return res.status(404).json({
                message: "URL not found"
            });
        }

        return res.status(200).json({
            message: "URL statistics fetched successfully",
            data: urlData
        });

    } catch (error) {
        console.error("Get URL Stats Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// 4. Get all shortened URLs
const getAllUrls = async (req, res) => {
    try {
        let page = parseInt(req.query.page) || 1;
        let limit = parseInt(req.query.limit) || 10;

        // Validate pagination
        if (page < 1 || limit < 1) {
            return res.status(400).json({
                message: "Page and limit must be positive"
            });
        }

        // Maximum 100 records per request
        limit = Math.min(limit, 100);

        const skip = (page - 1) * limit;

        const urls = await Url.find()
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .select("originalUrl shortCode clicks createdAt");

        const totalUrls = await Url.countDocuments();

        return res.status(200).json({
            page,
            limit,
            totalUrls,
            totalPages: Math.ceil(totalUrls / limit),
            data: urls
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// 5. Delete a shortened URL
const deleteUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const deletedUrl = await Url.findOneAndDelete({
            shortCode
        });

        if (!deletedUrl) {
            return res.status(404).json({
                message: "URL not found"
            });
        }
        await redisClient.del(`url:${shortCode}`);

        return res.status(200).json({
            message: "URL deleted successfully",
            shortCode: deletedUrl.shortCode
        });

    } catch (error) {
        console.error("Delete URL Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const getDashboardStats = async (req, res) => {
    try {
        const stats = await Url.aggregate([
            {
                $group: {
                    _id: null,

                    totalUrls: {
                        $sum: 1
                    },

                    totalClicks: {
                        $sum: "$clicks"
                    }
                }
            }
        ]);

        const popularUrls = await Url.find()
            .sort({ clicks: -1 })
            .limit(5)
            .select("originalUrl shortCode clicks");

        return res.status(200).json({
            dashboard: stats[0] || {
                totalUrls: 0,
                totalClicks: 0
            },
            popularUrls
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// Export all controllers
module.exports = {
    createShortUrl,
    redirectUrl,
    getUrlStats,
    getAllUrls,
    deleteUrl,
    getDashboardStats
};
