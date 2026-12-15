const DISHES = [
    {
        name: "Pad Thai", region: "central", spice: 1,
        desc: "Rice noodles stir-fried with shrimp, tofu, egg and peanuts. Try a squeeze of fresh lime.",
        desc_es: "Fideos de arroz salteados con gambas, tofu, huevo y cacahuetes. Prueba a añadirles un poco de lima.",
        where: "Thip Samai · Maha Chai Rd",
        where_es: "Thip Samai · Maha Chai Rd",
        image: "assets/food/pad-thai.webp"
    },
    {
        name: "Pad Kra Pao + Khai Dao", region: "central", spice: 3, spotId: 32,
        desc: "Minced meat with holy basil, garlic and chili. Try mixing the fried egg yolk into the rice.",
        desc_es: "Carne picada con albahaca sagrada, ajo y chile. Prueba a mezclar la yema del huevo frito con el arroz.",
        where: "Three Little Birds · Mo Chit",
        where_es: "Three Little Birds · Mo Chit",
        image: "assets/food/pad-kra-pao.webp"
    },
    {
        name: "Tom Yum Kung", region: "central", spice: 3,
        desc: "Hot and sour shrimp soup with mushrooms, galangal and lemongrass.",
        desc_es: "Sopa de gambas y setas, ácida y picante, con galanga y hierba limón.",
        where: "P'Aor · Phetchaburi Soi 5",
        where_es: "P'Aor · Phetchaburi Soi 5",
        image: "assets/food/tom-yum-kung.webp"
    },
    {
        name: "Massaman Curry", region: "central", spice: 1,
        desc: "A mild curry with potatoes, peanuts and slow-cooked meat. Save a little rice for the sauce.",
        desc_es: "Curry suave con patatas, cacahuetes y carne cocinada a fuego lento. Reserva algo de arroz para la salsa.",
        where: "Krua Apsorn · Samsen Rd",
        where_es: "Krua Apsorn · Samsen Rd",
        image: "assets/food/massaman.webp"
    },
    {
        name: "Keng Kiaow Wan", region: "central", spice: 3,
        desc: "Green chili curry with coconut milk, Thai eggplant, bamboo shoots and basil. The heat builds gradually.",
        desc_es: "Curry verde de coco con berenjena tailandesa, brotes de bambú y albahaca. El picante se nota al final.",
        recommendations: [
            { spotId: 33 },
            { where: "Krua Apsorn or a street stall", where_es: "Krua Apsorn o un puesto callejero" }
        ],
        image: "assets/food/green-curry.webp"
    },
    {
        name: "Tom Kha Kai", region: "central", spice: 1,
        desc: "Chicken soup with coconut milk, galangal, lemongrass and lime leaves. Milder than Tom Yum.",
        desc_es: "Sopa de pollo con leche de coco, galanga, hierba limón y hojas de lima. Es más suave que la Tom Yum.",
        where: "Any spot that cooks to order",
        where_es: "Cualquier sitio que cocine al momento",
        image: "assets/food/tom-kha-kai.webp"
    },
    {
        name: "Pak Bung Fai Deng", region: "central", spice: 2,
        desc: "Water spinach stir-fried over high heat in a wok with garlic, chili and soybean paste.",
        desc_es: "Espinaca de agua salteada en el wok a fuego vivo con ajo, chile y pasta de soja.",
        where: "Street stalls · order it as a side",
        where_es: "Puestos callejeros · pídela de guarnición",
        image: "assets/food/pak-bung-fai-deng.webp"
    },
    {
        name: "Pad Kee Mao", region: "central", spice: 3,
        desc: "Also known as drunken noodles, these wide rice noodles are stir-fried with chili, garlic and holy basil.",
        desc_es: "Los «fideos borrachos» son fideos anchos de arroz salteados con chile, ajo y albahaca sagrada.",
        where: "Late-night street stalls",
        where_es: "Puestos que siguen abiertos de madrugada",
        image: "assets/food/pad-kee-mao.webp"
    },
    {
        name: "Pad See Ew", region: "central", spice: 0,
        desc: "Wide rice noodles with dark soy sauce, Chinese broccoli and egg. A good choice if you prefer mild dishes.",
        desc_es: "Fideos anchos de arroz con salsa de soja oscura, brócoli chino y huevo. Una opción sin picante.",
        where: "Street stalls all over town",
        where_es: "Puestos callejeros por toda la ciudad",
        image: "assets/food/pad-see-ew.webp"
    },
    {
        name: "Pad Kra Pao Muu Crob", region: "central", spice: 3, spotId: 32,
        desc: "A variation on Pad Kra Pao with crispy pork belly, holy basil and chili.",
        desc_es: "Una variante del Pad Kra Pao con panceta crujiente, albahaca sagrada y chile.",
        where: "Three Little Birds · Mo Chit",
        where_es: "Three Little Birds · Mo Chit",
        image: "assets/food/pad-kra-pao-muu-crob.webp"
    },
    {
        name: "Khao Pad", region: "central", spice: 1,
        desc: "Thai fried rice with egg and onion. You can usually choose between meat and seafood.",
        desc_es: "Arroz frito tailandés con huevo y cebolla. Normalmente puedes elegir entre carne y marisco.",
        where: "Just about anywhere",
        where_es: "En casi cualquier sitio",
        image: "assets/food/khao-pad.webp"
    },
    {
        name: "Som Tam", region: "isaan", spice: 4,
        desc: "Green papaya salad with lime, peanuts and dried shrimp. You can ask for less chili.",
        desc_es: "Ensalada de papaya verde con lima, cacahuetes y gambas secas. Puedes pedirla con menos chile.",
        where: "Som Tam Nua · Siam Square Soi 5",
        where_es: "Som Tam Nua · Siam Square Soi 5",
        image: "assets/food/som-tam.webp"
    },
    {
        name: "Larb Moo", region: "isaan", spice: 3,
        desc: "Minced pork salad with lime, mint, fish sauce and chili. Toasted rice adds a little crunch.",
        desc_es: "Ensalada de cerdo picado con lima, menta, salsa de pescado y chile. El arroz tostado le da textura.",
        where: "Sabaijai or Baan Somtum",
        where_es: "Sabaijai o Baan Somtum",
        image: "assets/food/larb-moo.webp"
    },
    {
        name: "Gai Yang", region: "isaan", spice: 1,
        desc: "Marinated chicken grilled over charcoal. Try rolling sticky rice into small balls to dip in the sauce.",
        desc_es: "Pollo marinado a la brasa. Puedes hacer bolitas de arroz glutinoso para mojarlas en la salsa.",
        where: "Polo Fried Chicken · Soi Polo",
        where_es: "Polo Fried Chicken · Soi Polo",
        image: "assets/food/gai-yang.webp"
    },
    {
        name: "Khao Soi", region: "north", spice: 2,
        desc: "Curry soup with tender egg noodles and a topping of crisp noodles. Try it with the pickled greens.",
        desc_es: "Sopa de curry con fideos de huevo tiernos y una capa de fideos crujientes. Pruébala con los encurtidos.",
        where: "Ongtong Khao Soi · Ekamai",
        where_es: "Ongtong Khao Soi · Ekamai",
        image: "assets/food/khao-soi.webp"
    },
    {
        name: "Sai Oua", region: "north", spice: 2,
        desc: "Grilled pork sausage with lemongrass, lime leaves and chili. It goes well with sticky rice.",
        desc_es: "Salchicha de cerdo a la brasa con hierba limón, hojas de lima y chile. Acompáñala con arroz glutinoso.",
        where: "Huen Phen · Chiang Mai",
        where_es: "Huen Phen · Chiang Mai",
        image: "assets/food/sai-oua.webp"
    },
    {
        name: "Kanom Jeen Nam Ngiao", region: "north", spice: 2,
        desc: "Rice noodles in a tangy tomato and pork broth with cubes of cooked blood and dried chili.",
        desc_es: "Fideos de arroz en caldo de tomate y cerdo, con dados de sangre cocida y chile seco.",
        where: "Chatuchak Weekend Market",
        where_es: "Mercado de fin de semana de Chatuchak",
        image: "assets/food/nam-ngiao.webp"
    },
    {
        name: "Gaeng Tai Pla", region: "south", spice: 5,
        desc: "A very spicy curry made with fermented fish innards. Start with a small spoonful.",
        desc_es: "Curry muy picante de vísceras de pescado fermentadas. Te recomiendo empezar con una cucharadita.",
        where: "Khua Kling Pak Sod · Thonglor",
        where_es: "Khua Kling Pak Sod · Thonglor",
        image: "assets/food/gaeng-tai-pla.webp"
    },
    {
        name: "Khua Kling", region: "south", spice: 4,
        desc: "Dry curry with minced meat, turmeric, lemongrass and plenty of chili. Extra rice helps with the heat.",
        desc_es: "Curry seco de carne picada con cúrcuma, hierba limón y chile. Pide más arroz para suavizar el picante.",
        where: "Khua Kling Pak Sod · Silom",
        where_es: "Khua Kling Pak Sod · Silom",
        image: "assets/food/khua-kling.webp"
    },
    {
        name: "Roti & Mataba", region: "south", spice: 0,
        desc: "Roti is a flaky flatbread that goes well with curry. Try the chicken and egg filling in a mataba.",
        desc_es: "El roti es un pan hojaldrado que puedes tomar con curry. Si lo prefieres relleno, prueba el mataba de pollo y huevo.",
        recommendations: [
            { spotId: 33 },
            { spotId: 26, where: "Yaowarat night stalls", where_es: "Puestos nocturnos de Yaowarat" }
        ],
        image: "assets/food/roti.webp"
    },
    {
        name: "Kanom Tuay", region: "dessert", spice: 0,
        desc: "Sweet pandan pudding topped with lightly salted coconut cream. Try both layers in one spoonful.",
        desc_es: "Flan dulce de pandán con crema de coco ligeramente salada. Prueba las dos capas en la misma cucharada.",
        where: "Or Tor Kor or Chatuchak Market",
        where_es: "Mercados de Or Tor Kor o Chatuchak",
        image: "assets/food/kanom-tuay.webp"
    }
];
