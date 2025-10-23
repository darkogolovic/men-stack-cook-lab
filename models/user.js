const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: String,
  ingredients: [],
});

const foodSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  recipes: [recipeSchema],
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  pantry: [foodSchema],
});

const User = mongoose.model("User", userSchema);

module.exports = User
