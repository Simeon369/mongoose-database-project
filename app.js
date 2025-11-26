// Import required modules
const mongoose = require('mongoose');
require('dotenv').config();

// Import Person model
const Person = require('./models/person');

// Connect to MongoDB database
mongoose.connect(process.env.MONGO_URI, { 
    useNewUrlParser: true, 
    useUnifiedTopology: true 
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

// Create and Save a Record of a Model
const createAndSavePerson = () => {
    return new Promise((resolve, reject) => {
        const person = new Person({
            name: "John Doe",
            age: 25,
            favoriteFoods: ["pizza", "pasta", "salad"]
        });
        
        person.save(function(err, data) {
            if (err) {
                reject(err);
            } else {
                console.log('Person saved successfully:', data);
                resolve(data);
            }
        });
    });
};

// Create Many Records with model.create()
const createManyPeople = (arrayOfPeople) => {
    return new Promise((resolve, reject) => {
        Person.create(arrayOfPeople, function(err, data) {
            if (err) {
                reject(err);
            } else {
                console.log('Multiple people created:', data);
                resolve(data);
            }
        });
    });
};

// Use model.find() to Search Your Database
const findPeopleByName = (personName) => {
    return new Promise((resolve, reject) => {
        Person.find({ name: personName }, function(err, data) {
            if (err) {
                reject(err);
            } else {
                console.log(`People named ${personName}:`, data);
                resolve(data);
            }
        });
    });
};

// Use model.findOne() to Return a Single Matching Document
const findOneByFood = (food) => {
    return new Promise((resolve, reject) => {
        Person.findOne({ favoriteFoods: food }, function(err, data) {
            if (err) {
                reject(err);
            } else {
                console.log(`Person who likes ${food}:`, data);
                resolve(data);
            }
        });
    });
};

// Use model.findById() to Search Your Database By _id
const findPersonById = (personId) => {
    return new Promise((resolve, reject) => {
        Person.findById(personId, function(err, data) {
            if (err) {
                reject(err);
            } else {
                console.log(`Person with ID ${personId}:`, data);
                resolve(data);
            }
        });
    });
};

// Perform Classic Updates by Running Find, Edit, then Save
const findEditThenSave = (personId) => {
    return new Promise((resolve, reject) => {
        Person.findById(personId, function(err, person) {
            if (err) {
                reject(err);
            } else if (!person) {
                reject(new Error('Person not found'));
            } else {
                person.favoriteFoods.push("hamburger");
                person.save(function(err, updatedPerson) {
                    if (err) {
                        reject(err);
                    } else {
                        console.log('Person updated with hamburger:', updatedPerson);
                        resolve(updatedPerson);
                    }
                });
            }
        });
    });
};

// Perform New Updates Using model.findOneAndUpdate()
const findAndUpdate = (personName) => {
    return new Promise((resolve, reject) => {
        Person.findOneAndUpdate(
            { name: personName },
            { age: 20 },
            { new: true },
            function(err, updatedDoc) {
                if (err) {
                    reject(err);
                } else {
                    console.log(`Updated ${personName}'s age to 20:`, updatedDoc);
                    resolve(updatedDoc);
                }
            }
        );
    });
};

// Delete One Document Using model.findByIdAndRemove
const removeById = (personId) => {
    return new Promise((resolve, reject) => {
        Person.findByIdAndRemove(personId, function(err, removedDoc) {
            if (err) {
                reject(err);
            } else {
                console.log('Removed person:', removedDoc);
                resolve(removedDoc);
            }
        });
    });
};

// Delete Many Documents with model.remove()
const removeManyPeople = () => {
    return new Promise((resolve, reject) => {
        Person.deleteMany({ name: "Mary" }, function(err, result) {
            if (err) {
                reject(err);
            } else {
                console.log('Removed Marys:', result);
                resolve(result);
            }
        });
    });
};

// Chain Search Query Helpers to Narrow Search Results
const queryChain = () => {
    return new Promise((resolve, reject) => {
        Person.find({ favoriteFoods: "burritos" })
            .sort({ name: 1 })
            .limit(2)
            .select('-age')
            .exec(function(err, data) {
                if (err) {
                    reject(err);
                } else {
                    console.log('People who like burritos (sorted, limited, no age):', data);
                    resolve(data);
                }
            });
    });
};

// Main function to run all examples
const runExamples = async () => {
    try {
        console.log('=== Starting MongoDB Mongoose Examples ===\n');
        
        // 1. Create and save a single person
        console.log('1. Creating a single person...');
        const savedPerson = await createAndSavePerson();
        
        // 2. Create multiple people
        console.log('\n2. Creating multiple people...');
        const peopleArray = [
            { name: "Alice", age: 30, favoriteFoods: ["sushi", "burritos"] },
            { name: "Bob", age: 25, favoriteFoods: ["pizza", "burgers"] },
            { name: "Mary", age: 35, favoriteFoods: ["salad", "burritos"] },
            { name: "Mary", age: 28, favoriteFoods: ["pasta", "ice cream"] }
        ];
        const createdPeople = await createManyPeople(peopleArray);
        
        // 3. Find people by name
        console.log('\n3. Finding people named "Alice"...');
        const alices = await findPeopleByName("Alice");
        
        // 4. Find one by food
        console.log('\n4. Finding one person who likes burritos...');
        const burritoLover = await findOneByFood("burritos");
        
        // 5. Find by ID
        console.log('\n5. Finding person by ID...');
        const personById = await findPersonById(savedPerson._id);
        
        // 6. Find, edit, then save
        console.log('\n6. Finding, editing, and saving...');
        const updatedPerson = await findEditThenSave(savedPerson._id);
        
        // 7. Find and update
        console.log('\n7. Finding and updating age...');
        const ageUpdated = await findAndUpdate("Bob");
        
        // 8. Query chain
        console.log('\n8. Running chained query...');
        const chainedResults = await queryChain();
        
        // 9. Remove by ID
        console.log('\n9. Removing person by ID...');
        const removedPerson = await removeById(savedPerson._id);
        
        // 10. Remove many
        console.log('\n10. Removing all people named Mary...');
        const removalResult = await removeManyPeople();
        
        console.log('\n=== All examples completed successfully! ===');
        
    } catch (error) {
        console.error('Error running examples:', error);
    } finally {
        // Close database connection
        mongoose.connection.close();
        console.log('Database connection closed.');
    }
};

// Run the examples
runExamples();