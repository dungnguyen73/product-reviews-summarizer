import { prisma } from "./prisma";

export async function seedDatabase() {
  try {
    const productCount = await prisma.product.count();
    if (productCount > 0) {
      console.log(`Database already has ${productCount} products. Skipping seeding.`);
      return;
    }

    console.log("Database is empty. Seeding sample products and reviews...");

    // Seed AeroSound Max Pro Headphones
    await prisma.product.create({
      data: {
        name: "AeroSound Max Pro Headphones",
        description: "Premium over-ear wireless headphones with active noise-cancellation, spatial audio support, and up to 40 hours of battery life.",
        price: 299.99,
        reviews: {
          create: [
            {
              author: "Jane Doe",
              rating: 5,
              content: "Amazing sound quality and the active noise cancelling is top-tier. Extremely comfortable for long hours of listening."
            },
            {
              author: "Alex Rivera",
              rating: 4,
              content: "The audio is spectacular, but the price is a bit high. Also, the app can be glitchy occasionally on Android."
            },
            {
              author: "Marcus Chen",
              rating: 5,
              content: "Battery life is outstanding! I only charge it once a week. ANC blocks out office chatter completely."
            },
            {
              author: "Sarah Jenkins",
              rating: 3,
              content: "Sound is fine, but it gets a bit warm around the ears after two hours of continuous use. Otherwise solid."
            }
          ]
        }
      }
    });

    // Seed KeyForge Tactile Mechanical Keyboard
    await prisma.product.create({
      data: {
        name: "KeyForge Tactile Mechanical Keyboard",
        description: "Hot-swappable tenkeyless mechanical keyboard featuring custom brown tactile switches, double-shot PBT keycaps, and vibrant RGB backlighting.",
        price: 149.50,
        reviews: {
          create: [
            {
              author: "TechEnthusiast",
              rating: 5,
              content: "The typing feel is incredibly satisfying. Heavy aluminum frame feels very premium. Highly recommend to programmers!"
            },
            {
              author: "Diana P.",
              rating: 4,
              content: "Solid keyboard, but the spacebar has a bit of rattle. RGB customization software is Windows-only unfortunately."
            },
            {
              author: "Liam Carter",
              rating: 5,
              content: "Absolutely love the switches! Perfect balance between typing comfort and acoustic feedback."
            },
            {
              author: "Chloe Bennett",
              rating: 3,
              content: "A bit too loud for open office environments. Kept getting glares from coworkers. Great for home office though."
            }
          ]
        }
      }
    });

    // Seed FitStep Pulse Smartwatch
    await prisma.product.create({
      data: {
        name: "FitStep Pulse Smartwatch",
        description: "Sleek health and fitness tracker with 24/7 heart rate monitoring, built-in GPS, sleep analysis, and water resistance up to 50 meters.",
        price: 199.00,
        reviews: {
          create: [
            {
              author: "RunFast",
              rating: 5,
              content: "Great for tracking runs with built-in GPS. Battery lasts about 6 days which is great compared to other smartwatches."
            },
            {
              author: "Emma Stone",
              rating: 4,
              content: "The heart rate sensor is accurate, but the sleep tracking sometimes logs awake time as light sleep."
            },
            {
              author: "David K.",
              rating: 3,
              content: "Nice display but sometimes loses connection with my iPhone. Notifications can be delayed."
            },
            {
              author: "Jason Miller",
              rating: 2,
              content: "Very disappointed in the screen brightness under direct sunlight. Hard to read during noon runs."
            }
          ]
        }
      }
    });

    // Seed BrewCraft Precision Coffee Maker
    await prisma.product.create({
      data: {
        name: "BrewCraft Precision Coffee Maker",
        description: "Programmable drip coffee maker with an integrated cone grinder, thermal carafe, and customizable brew strength.",
        price: 89.99,
        reviews: {
          create: [
            {
              author: "CoffeeLover",
              rating: 5,
              content: "Makes the perfect cup of coffee every morning. The integrated grinder is a game changer for fresh flavor."
            },
            {
              author: "Robert H.",
              rating: 5,
              content: "Excellent coffee temperature. The thermal carafe keeps it hot for hours without burning the coffee like hot plates do."
            },
            {
              author: "Alice Vance",
              rating: 3,
              content: "Grinder is very loud, woke up my kids. Also, cleaning the grinder chute is tedious."
            }
          ]
        }
      }
    });

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
