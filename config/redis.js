
const { Redis } = require("@upstash/redis");

const redisClient = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN
});

const connectRedis = async () => {
    try {
        await redisClient.ping();
        console.log("Upstash Redis Connected Successfully");
    } catch (error) {
        console.error("Upstash Redis Connection Failed:", error.message);
        throw error;
    }
};

module.exports = {
    redisClient,
    connectRedis
};
