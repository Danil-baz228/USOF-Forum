const SubscriptionModel = require("../models/SubscriptionModel");

class SubscriptionController {
    static async subscribe(req, res) {
        try {
            const { post_id } = req.params;
            await SubscriptionModel.subscribe(req.user.id, post_id);
            res.json({ message: "Subscribed to post" });
        } catch (err) {
            console.error("Subscribe error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

    static async unsubscribe(req, res) {
        try {
            const { post_id } = req.params;
            await SubscriptionModel.unsubscribe(req.user.id, post_id);
            res.json({ message: "Unsubscribed from post" });
        } catch (err) {
            console.error("Unsubscribe error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

    static async list(req, res) {
        try {
            const subs = await SubscriptionModel.list(req.user.id);
            res.json(subs || []);   
        } catch (err) {
            console.error("Subscription list error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }
}

module.exports = SubscriptionController;
