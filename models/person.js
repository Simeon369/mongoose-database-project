const mongoose = require('mongoose');

// Create Person Schema
const personSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        default: 0
    },
    favoriteFoods: {
        type: [String],
        default: []
    }
});

// Create and export Person Model
module.exports = mongoose.model('Person', personSchema);