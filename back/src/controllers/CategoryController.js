const CategoryModel = require("../models/CategoryModel");

class CategoryController {
  static async create(req, res) {
    try {
      const { title, description } = req.body;
      if (!title) return res.status(400).json({ error: "Title required" });

      const id = await CategoryModel.createCategory({ title, description });
      res.status(201).json({ message: "Category created", id });
    } catch (err) {
      console.error("CreateCategory error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getAll(req, res) {
    try {
      const categories = await CategoryModel.getAll();
      res.json(categories);
    } catch (err) {
      console.error("GetAllCategories error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getById(req, res) {
    try {
      const { category_id } = req.params;
      const category = await CategoryModel.getById(category_id);
      if (!category) return res.status(404).json({ error: "Category not found" });
      res.json(category);
    } catch (err) {
      console.error("GetCategoryById error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async update(req, res) {
    try {
      const { category_id } = req.params;
      const { title, description } = req.body;

      const success = await CategoryModel.updateCategory(category_id, { title, description });
      if (!success) return res.status(404).json({ error: "Category not found or nothing to update" });

      res.json({ message: "Category updated successfully" });
    } catch (err) {
      console.error("UpdateCategory error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async delete(req, res) {
    try {
      const { category_id } = req.params;
      const success = await CategoryModel.deleteCategory(category_id);
      if (!success) return res.status(404).json({ error: "Category not found" });

      res.json({ message: "Category deleted successfully" });
    } catch (err) {
      console.error("DeleteCategory error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getPosts(req, res) {
    try {
      const { category_id } = req.params;
      const posts = await CategoryModel.getPosts(category_id);
      res.json(posts);
    } catch (err) {
      console.error("GetPostsByCategory error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
}

module.exports = CategoryController;
