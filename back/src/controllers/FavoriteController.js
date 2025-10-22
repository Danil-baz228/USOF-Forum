const FavoriteModel = require("../models/FavoriteModel");

class FavoriteController {
    static async add(req, res) {
        try {
            const { post_id } = req.params;
            await FavoriteModel.add(req.user.id, post_id);
            res.json({ message: "Added to favorites" });
        } catch (err) {
            console.error("Favorite add error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

    static async remove(req, res) {
        try {
            const { post_id } = req.params;
            await FavoriteModel.remove(req.user.id, post_id);
            res.json({ message: "Removed from favorites" });
        } catch (err) {
            console.error("Favorite remove error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }

    static async list(req, res) {
        try {
            const favorites = await FavoriteModel.list(req.user.id);
            res.json(favorites || []);   
        } catch (err) {
            console.error("Favorite list error:", err);
            res.status(500).json({ error: "Internal server error" });
        }
    }
}

module.exports = FavoriteController;
