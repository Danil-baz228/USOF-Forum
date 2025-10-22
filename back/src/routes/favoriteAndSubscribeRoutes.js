const { Router } = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const FavoriteController = require("../controllers/FavoriteController");
const SubscriptionController = require("../controllers/SubscriptionController");

const router = Router();


router.get("/favorites", authMiddleware, FavoriteController.list);
router.post("/:post_id/favorite", authMiddleware, FavoriteController.add);
router.delete("/:post_id/favorite", authMiddleware, FavoriteController.remove);


router.get("/subscriptions", authMiddleware, SubscriptionController.list);
router.post("/:post_id/subscribe", authMiddleware, SubscriptionController.subscribe);
router.delete("/:post_id/subscribe", authMiddleware, SubscriptionController.unsubscribe);

module.exports = router;
