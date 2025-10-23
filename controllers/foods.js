const express = require("express");
const router = express.Router({ mergeParams: true });
const User = require("../models/user.js");

// GET /users/:userId/foods - lista hrane
router.get("/", async (req, res) => {
  try {
    const currentUser = await User.findById(req.params.userId);
    if (!currentUser) return res.status(404).send("User not found");

    res.render("pantry/index.ejs", { pantry: currentUser.pantry, user: currentUser });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading pantry");
  }
});

// POST /users/:userId/foods - dodaj novu hranu
router.post("/", async (req, res) => {
  try {
    const currentUser = await User.findById(req.params.userId);
    if (!currentUser) return res.status(404).send("User not found");

    const { name } = req.body;
    currentUser.pantry.push({ name, recipes: [] });
    await currentUser.save();

    res.redirect(`/users/${req.params.userId}/foods`);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error adding food");
  }
});

// GET /users/:userId/foods/:foodId - pojedinačna hrana sa receptima
router.get("/:foodId", async (req, res) => {
  try {
    const currentUser = await User.findById(req.params.userId);
    if (!currentUser) return res.status(404).send("User not found");

    const currentFood = currentUser.pantry.id(req.params.foodId);
    if (!currentFood) return res.status(404).send("Food not found");

    res.render("pantry/singleFood.ejs", { food: currentFood, user: currentUser });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading food");
  }
});

// POST /users/:userId/foods/:foodId/recipes - dodaj recept
router.post("/:foodId/recipes", async (req, res) => {
  try {
    const currentUser = await User.findById(req.params.userId);
    if (!currentUser) return res.status(404).send("User not found");

    const currentFood = currentUser.pantry.id(req.params.foodId);
    if (!currentFood) return res.status(404).send("Food not found");

    const { name, description, ingredients } = req.body;

    currentFood.recipes.push({
      name: name || "Untitled",
      description: description || "",
      ingredients: ingredients ? ingredients.split(",").map(i => i.trim()) : [],
    });

    await currentUser.save();

    res.redirect(`/users/${req.params.userId}/foods/${req.params.foodId}`);
  } catch (err) {
    console.error("Error adding recipe:", err);
    res.status(500).send("Error adding recipe");
  }
});

// DELETE /users/:userId/foods/:foodId - obrisi hranu
router.delete("/:foodId", async (req, res) => {
  try {
    const currentUser = await User.findById(req.params.userId);
    if (!currentUser) return res.status(404).send("User not found");

    const food = currentUser.pantry.id(req.params.foodId);
    if (!food) return res.status(404).send("Food not found");

    food.deleteOne();
    await currentUser.save();

    res.redirect(`/users/${req.params.userId}/foods`);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting food");
  }
});

// DELETE recepta /users/:userId/foods/:foodId/recipes/:recipeId
router.delete("/:foodId/recipes/:recipeId", async (req, res) => {
  try {
    const currentUser = await User.findById(req.params.userId);
    if (!currentUser) return res.status(404).send("User not found");

    const currentFood = currentUser.pantry.id(req.params.foodId);
    if (!currentFood) return res.status(404).send("Food not found");

    const recipe = currentFood.recipes.id(req.params.recipeId);
    if (!recipe) return res.status(404).send("Recipe not found");

    recipe.deleteOne();
    await currentUser.save();

    res.redirect(`/users/${req.params.userId}/foods/${req.params.foodId}`);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting recipe");
  }
});
router.post("/:foodId/recipes/:recipeId/ingredients", async (req, res) => {
  try {
    const { userId, foodId, recipeId } = req.params;
    const { ingredient } = req.body;

    const currentUser = await User.findById(userId);
    if (!currentUser) return res.status(404).send("User not found");

    const currentFood = currentUser.pantry.id(foodId);
    if (!currentFood) return res.status(404).send("Food not found");

    const currentRecipe = currentFood.recipes.id(recipeId);
    if (!currentRecipe) return res.status(404).send("Recipe not found");

    if (!currentRecipe.ingredients) currentRecipe.ingredients = [];
    currentRecipe.ingredients.push(ingredient);

    await currentUser.save();

    res.redirect(`/users/${userId}/foods/${foodId}`);
  } catch (err) {
    console.error("Error adding ingredient:", err);
    res.status(500).send("Error adding ingredient");
  }
});

module.exports = router;
