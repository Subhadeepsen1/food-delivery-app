import fs from "node:fs";
import path from "node:path";
import foodModel from "../models/foodModel.js";

const DEFAULT_MENU_ITEMS = [
    { name: "Greek Salad", price: 12, category: "Salad", image: "1716786282970food_1.png", description: "Crisp cucumbers, tomatoes, olives, and feta cheese tossed in olive oil and herbs." },
    { name: "Veg Salad", price: 18, category: "Salad", image: "1716786312602food_2.png", description: "Fresh seasonal greens, bell peppers, and crunchy garden vegetables with light dressing." },
    { name: "Clover Salad", price: 16, category: "Salad", image: "1716786339529food_3.png", description: "Vibrant mixed greens topped with roasted seeds and a zesty citrus vinaigrette." },
    { name: "Chicken Salad", price: 24, category: "Salad", image: "1716786370209food_4.png", description: "Tender grilled chicken breast served over crisp greens with creamy herb dressing." },
    { name: "Lasagna Rolls", price: 14, category: "Rolls", image: "1716786410946food_5.png", description: "Rolled pasta sheets stuffed with rich ricotta, marinara, and melted mozzarella." },
    { name: "Peri Peri Rolls", price: 12, category: "Rolls", image: "1716786465720food_6.png", description: "Fiery peri-peri spiced filling wrapped in a warm, flaky flatbread." },
    { name: "Chicken Rolls", price: 20, category: "Rolls", image: "1716786494425food_7.png", description: "Juicy marinated chicken strips, onions, and tangy sauce in a toasted wrap." },
    { name: "Veg Rolls", price: 15, category: "Rolls", image: "1716786531225food_8.png", description: "Spiced sauteed vegetables and mint chutney rolled in crisp paratha." },
    { name: "Ripple Ice Cream", price: 14, category: "Desserts", image: "1716786565249food_9.png", description: "Velvety cream swirled with sweet berry ripple ribbons." },
    { name: "Fruit Ice Cream", price: 22, category: "Desserts", image: "1716786591647food_10.png", description: "Chilled fruit-infused ice cream topped with fresh orchard pieces." },
    { name: "Jar Ice Cream", price: 10, category: "Desserts", image: "1716786631225food_11.png", description: "Layered dessert jar packed with creamy ice cream, fudge, and crunch." },
    { name: "Vanilla Ice Cream", price: 12, category: "Desserts", image: "1716786658040food_12.png", description: "Classic Madagascar vanilla bean ice cream with a smooth, rich finish." },
    { name: "Chicken Sandwich", price: 12, category: "Sandwich", image: "1716786701624food_13.png", description: "Grilled chicken, lettuce, and house garlic mayo layered between toasted bread." },
    { name: "Vegan Sandwich", price: 18, category: "Sandwich", image: "1716786736480food_14.png", description: "Roasted veggies, avocado spread, and crisp greens on artisan multigrain bread." },
    { name: "Grilled Sandwich", price: 16, category: "Sandwich", image: "1716786802697food_15.png", description: "Golden-toasted sandwich filled with melted cheese and seasoned vegetables." },
    { name: "Bread Sandwich", price: 24, category: "Sandwich", image: "1716786831839food_16.png", description: "Hearty double-decker sandwich packed with fresh fillings and savory spread." },
    { name: "Cup Cake", price: 14, category: "Cake", image: "1716786877320food_17.png", description: "Soft vanilla sponge cupcake crowned with whipped buttercream frosting." },
    { name: "Vegan Cake", price: 12, category: "Cake", image: "1716786901824food_18.png", description: "Moist plant-based chocolate cake finished with dairy-free cocoa glaze." },
    { name: "Sliced Cake", price: 15, category: "Cake", image: "1716786936664food_20.png", description: "Rich layered celebration cake slice with silky cream filling." },
    { name: "Garlic Mushroom", price: 14, category: "Pure Veg", image: "1716787070939food_21.png", description: "Button mushrooms sauteed in roasted garlic butter and fresh herbs." },
    { name: "Fried Cauliflower", price: 22, category: "Pure Veg", image: "1716787102067food_22.png", description: "Crispy golden cauliflower florets tossed in a savory spiced glaze." },
    { name: "Mix Veg Pulao", price: 10, category: "Pure Veg", image: "1716787136063food_23.png", description: "Fragrant basmati rice cooked with garden vegetables and whole aromatic spices." },
    { name: "Rice Zucchini", price: 12, category: "Pure Veg", image: "1716787199696food_24.png", description: "Herbed rice bowl paired with tender grilled zucchini and mild seasoning." },
    { name: "Cheese Pasta", price: 12, category: "Pasta", image: "1716787237608food_25.png", description: "Al dente pasta folded into a rich, velvety four-cheese sauce." },
    { name: "Tomato Pasta", price: 18, category: "Pasta", image: "1716787271855food_26.png", description: "Penne simmered in slow-cooked San Marzano tomato sauce and fresh basil." },
    { name: "Creamy Pasta", price: 16, category: "Pasta", image: "1716787348168food_27.png", description: "Silky Alfredo cream pasta garnished with cracked black pepper and herbs." },
    { name: "Chicken Pasta", price: 24, category: "Pasta", image: "1716787380793food_28.png", description: "Tender seared chicken tossed with pasta in a savory parmesan cream sauce." },
    { name: "Butter Noodles", price: 14, category: "Noodles", image: "1716787433663food_29.png", description: "Wok-tossed noodles glazed in savory garlic butter and spring onions." },
    { name: "Veg Noodles", price: 12, category: "Noodles", image: "1716787464240food_30.png", description: "Stir-fried noodles loaded with crisp cabbage, carrots, and soy-ginger sauce." },
    { name: "Somen Noodles", price: 20, category: "Noodles", image: "1716787487735food_31.png", description: "Delicate wheat noodles served with savory broth-inspired aromatics." },
    { name: "Cooked Noodles", price: 15, category: "Noodles", image: "1716787516239food_32.png", description: "Classic street-style stir-fried noodles with bold seasoning and veggies." },
];

export const seedDefaultMenuIfEmpty = async () => {
    if (process.env.AUTO_SEED_MENU === "false") return;
    try {
        const count = await foodModel.countDocuments();
        if (count > 0) return;

        const availableItems = DEFAULT_MENU_ITEMS.filter((item) =>
            fs.existsSync(path.join("uploads", item.image))
        );

        if (availableItems.length > 0) {
            await foodModel.insertMany(availableItems);
            console.log(`Seeded ${availableItems.length} default menu items.`);
        }
    } catch (error) {
        console.error("Default menu seed error:", error.message);
    }
};
