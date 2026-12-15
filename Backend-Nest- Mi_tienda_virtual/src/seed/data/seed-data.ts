import * as bcrypt from 'bcrypt';

interface SeedProduct {
    description: string;
    images: string[];
    stock: number;
    price: number;
    sizes: ValidSizes[];
    slug: string;
    tags: string[];
    title: string;
    type: ValidTypes;
    gender: 'men'|'women'|'kid'|'unisex'
}

type ValidSizes = 'XS'|'S'|'M'|'L'|'XL'|'XXL'|'XXXL';
type ValidTypes =
    | 'poleras'
    | 'pantalones'
    | 'chompas'
    | 'chaquetas'
    | 'gorras'
    | 'gorros'
    | 'enterizos';

interface SeedUser {
    email:    string;
    fullName: string;
    password: string;
    roles:     string[];
}


interface SeedData {
    users: SeedUser[];
    products: SeedProduct[];
}


export const initialData: SeedData = {

    users: [
        {
            email: 'test1@google.com',
            fullName: 'Usuario Administrador',
            password: bcrypt.hashSync( 'Abc123', 10 ),
            roles: ['admin']
        },
        {
            email: 'test2@google.com',
            fullName: 'Cliente de prueba',
            password: bcrypt.hashSync( 'Abc123', 10 ),
            roles: ['user','super']
        }
    ],

    products: [
        {
            description: "Sudadera de cuello redondo para hombre. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '1740176-00-A_0_2000.jpg',
                '1740176-00-A_1.jpg',
            ],
            stock: 7,
            price: 75,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "chompa-cuello-redondo-hombre",
            type: 'chompas',
            tags: ["sudadera"],
            title: "Sudadera de cuello redondo para hombre",
            gender: 'men'
        },
        {
            description: "Chaqueta acolchada tipo camisa. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, XL, XXL.",
            images: [
                '1740507-00-A_0_2000.jpg',
                '1740507-00-A_1.jpg',
            ],
            stock: 5,
            price: 200,
            sizes: ['XS','S','M','XL','XXL'],
            slug: "chaqueta-acolchada-tipo-camisa-hombre",
            type: 'chaquetas',
            tags: ["chaqueta"],
            title: "Chaqueta acolchada tipo camisa",
            gender: 'men'
        },
        
        {
            description: "Chaqueta bomber liviana con cierre. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas S, M, L, XL, XXL.",
            images: [
                '1740250-00-A_0_2000.jpg',
                '1740250-00-A_1.jpg'
            ],
            stock: 10,
            price: 130,
            sizes: ['S','M','L','XL','XXL'],
            slug: "chaqueta-bomber-liviana-con-cierre-hombre",
            type: 'chaquetas',
            tags: ["polera"],
            title: "Chaqueta bomber liviana con cierre",
            gender: 'men'
        },

        {
            description: "Polera de manga larga Turbina. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L.",
            images: [
                '1740280-00-A_0_2000.jpg',
                '1740280-00-A_1.jpg',
            ],
            stock: 50,
            price: 45,
            sizes: ['XS','S','M','L'],
            slug: "polera-manga-larga-turbina-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera de manga larga Turbina",
            gender: 'men'
        },
        {
            description: "Polera de manga corta Turbina. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas M, L, XL, XXL.",
            images: [
                '1741416-00-A_0_2000.jpg',
                '1741416-00-A_1.jpg',
            ],
            stock: 50,
            price: 40,
            sizes: ['M','L','XL','XXL'],
            slug: "polera-manga-corta-turbina-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera de manga corta Turbina",
            gender: 'men'
        },
        {
            description: "Polera estampada con búho. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas M, L, XL, XXL.",
            images: [
                '7654393-00-A_2_2000.jpg',
                '7654393-00-A_3.jpg',
            ],
            stock: 0,
            price: 35,
            sizes: ['M','L','XL','XXL'],
            slug: "polera-estampada-buho-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera estampada con búho",
            gender: 'men'
        },
        {
            description: "Polera con diseño de energía solar. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas S, M, L, XL.",
            images: [
                '1703767-00-A_0_2000.jpg',
                '1703767-00-A_1.jpg',
            ],
            stock: 15,
            price: 35,
            sizes: ['S','M','L','XL'],
            slug: "polera-diseno-energia-solar-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera con diseño de energía solar",
            gender: 'men'
        },
        {
            description: "Polera Que brille el sol. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, XL, XXL.",
            images: [
                '1700280-00-A_0_2000.jpg',
                '1700280-00-A_1.jpg',
            ],
            stock: 17,
            price: 35,
            sizes: ['XS','S','XL','XXL'],
            slug: "polera-que-brille-el-sol-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera Que brille el sol",
            gender: 'men'
        },
        {
            description: "Polera con logotipo grande. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '8764734-00-A_0_2000.jpg',
                '8764734-00-A_1.jpg',
            ],
            stock: 12,
            price: 35,
            sizes: ['XS','S','M'],
            slug: "polera-logotipo-grande-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera con logotipo grande",
            gender: 'men'
        },
        {
            description: "Polera con logotipo T. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S.",
            images: [
                '7652426-00-A_0_2000.jpg',
                '7652426-00-A_1.jpg',
            ],
            stock: 5,
            price: 35,
            sizes: ['XS','S'],
            slug: "polera-logotipo-letra-t-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera con logotipo T",
            gender: 'men'
        },
        {
            description: "Polera con logotipo pequeño. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '8528839-00-A_0_2000.jpg',
                '8528839-00-A_2.jpg',
            ],
            stock: 2,
            price: 35,
            sizes: ['XS','S','M'],
            slug: "polera-logotipo-pequeno-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera con logotipo pequeño",
            gender: 'men'
        },
        {
            description: "Polera estilo tartán. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '1549268-00-A_0_2000.jpg',
                '1549268-00-A_2.jpg',
            ],
            stock: 82,
            price: 35,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "polera-cuadros-tartan-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera estilo tartán",
            gender: 'men'
        },
        {
            description: "Polera de energía. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XL, XXL.",
            images: [
                '9877034-00-A_0_2000.jpg',
                '9877034-00-A_2.jpg',
            ],
            stock: 24,
            price: 35,
            sizes: ['XL','XXL'],
            slug: "polera-energia-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera de energía",
            gender: 'men'
        },
        {
            description: "Polera Día de la Batería. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, XXL.",
            images: [
                '1633802-00-A_0_2000.jpg',
                '1633802-00-A_2.jpg',
            ],
            stock: 5,
            price: 30,
            sizes: ['XS','S','XXL'],
            slug: "polera-dia-de-la-bateria-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera Día de la Batería",
            gender: 'men'
        },
        {
            description: "Polera gráfica para hombre. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas M, L.",
            images: [
                '7654399-00-A_0_2000.jpg',
                '7654399-00-A_1.jpg',
            ],
            stock: 150,
            price: 30,
            sizes: ['M','L'],
            slug: "polera-grafica-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera gráfica para hombre",
            gender: 'men'
        },
        {
            description: "Polera edición especial. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '7652410-00-A_0.jpg',
                '7652410-00-A_1_2000.jpg',
            ],
            stock: 10,
            price: 35,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "polera-edicion-especial-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera edición especial",
            gender: 'men'
        },
        {
            description: "Polera con diseño geométrico. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L.",
            images: [
                '8764600-00-A_0_2000.jpg',
                '8764600-00-A_2.jpg',
            ],
            stock: 34,
            price: 35,
            sizes: ['XS','S','M','L'],
            slug: "polera-diseno-geometrico-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera con diseño geométrico",
            gender: 'men'
        },
        {
            description: "Polera de manga larga con logotipo. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XL, XXL.",
            images: [
                '8764813-00-A_0_2000.jpg',
                '8764813-00-A_1.jpg',
            ],
            stock: 15,
            price: 40,
            sizes: ['XL','XXL'],
            slug: "polera-manga-larga-logotipo-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera de manga larga con logotipo",
            gender: 'men'
        },
        {
            description: "Polera de manga larga con logotipo T. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, XXL.",
            images: [
                '8529198-00-A_0_2000.jpg',
                '8529198-00-A_1.jpg',
            ],
            stock: 12,
            price: 40,
            sizes: ['XS','XXL'],
            slug: "polera-manga-larga-logotipo-t-hombre",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera de manga larga con logotipo T",
            gender: 'men'
        },
        {
            description: "Polerón liviano con capucha. Prenda abrigada y cómoda, ideal para los días frescos, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '1740245-00-A_0_2000.jpg',
                '1740245-00-A_1.jpg',
            ],
            stock: 10,
            price: 115,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "chompa-liviana-capucha-hombre",
            type: 'chompas',
            tags: ["polerón"],
            title: "Polerón liviano con capucha",
            gender: 'men'
        },
        {
            description: "Polerón clásico con capucha unisex. Prenda abrigada y cómoda, ideal para los días frescos, pensada para todas las personas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '1740051-00-A_0_2000.jpg',
                '1740051-00-A_1.jpg',
            ],
            stock: 10,
            price: 130,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "chompa-clasica-capucha-unisex",
            type: 'chompas',
            tags: ["polerón"],
            title: "Polerón clásico con capucha unisex",
            gender: 'unisex'
        },
        {
            description: "Polerón con cierre completo. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, L, XL, XXL.",
            images: [
                '1741111-00-A_0_2000.jpg',
                '1741111-00-A_1.jpg',
            ],
            stock: 100,
            price: 85,
            sizes: ['XS','L','XL','XXL'],
            slug: "chompa-cierre-completo-hombre",
            type: 'chompas',
            tags: ["polera"],
            title: "Polerón con cierre completo",
            gender: 'men'
        },
        {
            description: "Polerón gris de medio cierre. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '1740140-00-A_0_2000.jpg',
                '1740140-00-A_1.jpg',
            ],
            stock: 7,
            price: 85,
            sizes: ['XS','S','M'],
            slug: "chompa-gris-medio-cierre-hombre",
            type: 'chompas',
            tags: ["polera"],
            title: "Polerón gris de medio cierre",
            gender: 'men'
        },
        {
            description: "Polerón blanco de medio cierre. Prenda versátil y cómoda para el uso diario, pensada para hombres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L.",
            images: [
                '1740145-00-A_2_2000.jpg',
                '1740145-00-A_1.jpg',
            ],
            stock: 15,
            price: 85,
            sizes: ['XS','S','M','L'],
            slug: "chompa-blanca-medio-cierre-hombre",
            type: 'chompas',
            tags: ["polera"],
            title: "Polerón blanco de medio cierre",
            gender: 'men'
        },
        {
            description: "Polerón con logotipo grande. Prenda abrigada y cómoda, ideal para los días frescos, pensada para todas las personas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, XL, XXL.",
            images: [
                '8529107-00-A_0_2000.jpg',
                '8529107-00-A_1.jpg',
            ],
            stock: 15,
            price: 70,
            sizes: ['XS','S','XL','XXL'],
            slug: "chompa-logotipo-grande-unisex",
            type: 'chompas',
            tags: ["polerón"],
            title: "Polerón con logotipo grande",
            gender: 'unisex'
        },
        {
            description: "Polerón con diseño urbano. Prenda abrigada y cómoda, ideal para los días frescos, pensada para todas las personas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '7654420-00-A_0_2000.jpg',
                '7654420-00-A_1_2000.jpg',
            ],
            stock: 13,
            price: 60,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "chompa-diseno-urbano-unisex",
            type: 'chompas',
            tags: ["polerón"],
            title: "Polerón con diseño urbano",
            gender: 'unisex'
        },
        {
            description: "Gorra con logotipo T. Accesorio práctico y versátil para completar tu estilo, pensada para todas las personas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '1657932-00-A_0_2000.jpg',
                '1657932-00-A_1.jpg',
            ],
            stock: 11,
            price: 30,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "gorra-logotipo-t-unisex",
            type: 'gorras',
            tags: ["accesorios"],
            title: "Gorra con logotipo T",
            gender: 'unisex'
        },
        {
            description: "Gorro térmico con puño. Accesorio práctico y versátil para completar tu estilo, pensada para todas las personas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '1740417-00-A_0_2000.jpg',
                '1740417-00-A_1.jpg',
            ],
            stock: 13,
            price: 35,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "gorro-termico-con-puno-unisex",
            type: 'gorros',
            tags: ["accesorios"],
            title: "Gorro térmico con puño",
            gender: 'unisex'
        },
        {
            description: "Chaqueta acolchada corta para mujer. Prenda abrigada y cómoda, ideal para los días frescos, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '1740535-00-A_0_2000.jpg',
                '1740535-00-A_1.jpg',
            ],
            stock: 85,
            price: 225,
            sizes: ['XS','S','M'],
            slug: "chaqueta-acolchada-corta-mujer",
            type: 'chaquetas',
            tags: ["polerón"],
            title: "Chaqueta acolchada corta para mujer",
            gender: 'women'
        },
        {
            description: "Polerón corto de medio cierre para mujer. Prenda abrigada y cómoda, ideal para los días frescos, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, XXL.",
            images: [
                '1740226-00-A_0_2000.jpg',
                '1740226-00-A_1.jpg',
            ],
            stock: 10,
            price: 130,
            sizes: ['XS','S','M','XXL'],
            slug: "chompa-corta-medio-cierre-mujer",
            type: 'chompas',
            tags: ["polerón"],
            title: "Polerón corto de medio cierre para mujer",
            gender: 'women'
        },
        {
            description: "Sudadera holgada para mujer. Prenda abrigada y cómoda, ideal para los días frescos, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '1740260-00-A_0_2000.jpg',
                '1740260-00-A_1.jpg',
            ],
            stock: 9,
            price: 110,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "chompa-holgada-mujer",
            type: 'chompas',
            tags: ["polerón"],
            title: "Sudadera holgada para mujer",
            gender: 'women'
        },
        {
            description: "Polera corta de manga larga para mujer. Prenda versátil y cómoda para el uso diario, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '1740290-00-A_0_2000.jpg',
                '1740290-00-A_1.jpg',
            ],
            stock: 10,
            price: 45,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "polera-corta-manga-larga-mujer",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera corta de manga larga para mujer",
            gender: 'women'
        },
        {
            description: "Polera corta de manga corta para mujer. Prenda versátil y cómoda para el uso diario, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S.",
            images: [
                '1741441-00-A_0_2000.jpg',
                '1741441-00-A_1.jpg',
            ],
            stock: 0,
            price: 40,
            sizes: ['XS','S'],
            slug: "polera-corta-manga-corta-mujer",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera corta de manga corta para mujer",
            gender: 'women'
        },
        {
            description: "Polera de escote redondo para mujer. Prenda versátil y cómoda para el uso diario, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '8765090-00-A_0_2000.jpg',
                '8765090-00-A_1.jpg',
            ],
            stock: 30,
            price: 35,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "polera-escote-redondo-mujer",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera de escote redondo para mujer",
            gender: 'women'
        },
        {
            description: "Polera de manga larga con escote redondo. Prenda versátil y cómoda para el uso diario, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, L, XL, XXL.",
            images: [
                '8765100-00-A_0_2000.jpg',
                '8765100-00-A_1.jpg',
            ],
            stock: 16,
            price: 40,
            sizes: ['XS','S','L','XL','XXL'],
            slug: "polera-manga-larga-escote-redondo-mujer",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera de manga larga con escote redondo",
            gender: 'women'
        },
        {
            description: "Polera de cuello V para mujer. Prenda versátil y cómoda para el uso diario, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '8765120-00-A_0_2000.jpg',
                '8765120-00-A_1.jpg',
            ],
            stock: 18,
            price: 35,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "polera-cuello-v-mujer",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera de cuello V para mujer",
            gender: 'women'
        },
        {
            description: "Polera de cuello redondo con logotipo grande. Prenda versátil y cómoda para el uso diario, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XL, XXL.",
            images: [
                '8765115-00-A_0_2000.jpg',
                '8765115-00-A_1.jpg',
            ],
            stock: 5,
            price: 35,
            sizes: ['XL','XXL'],
            slug: "polera-cuello-redondo-logotipo-grande-mujer",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera de cuello redondo con logotipo grande",
            gender: 'women'
        },
        {
            description: "Polera estilo tartán para mujer. Prenda versátil y cómoda para el uso diario, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas S, M.",
            images: [
                '1549275-00-A_0_2000.jpg',
                '1549275-00-A_1.jpg',
            ],
            stock: 16,
            price: 35,
            sizes: ['S','M'],
            slug: "polera-cuadros-tartan-mujer",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera estilo tartán para mujer",
            gender: 'women'
        },
        {
            description: "Polera estampada para mujer. Prenda versátil y cómoda para el uso diario, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '9877040-00-A_0_2000.jpg',
                '9877040-00-A_1.jpg',
            ],
            stock: 10,
            price: 130,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "polera-estampada-mujer",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera estampada para mujer",
            gender: 'women'
        },
        {
            description: "Chaqueta urbana para mujer. Prenda versátil y cómoda para el uso diario, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas M, L, XL, XXL.",
            images: [
                '5645680-00-A_0_2000.jpg',
                '5645680-00-A_3.jpg',
            ],
            stock: 3,
            price: 90,
            sizes: ['M','L','XL','XXL'],
            slug: "chaqueta-urbana-mujer",
            type: 'chaquetas',
            tags: ["polera"],
            title: "Chaqueta urbana para mujer",
            gender: 'women'
        },
        {
            description: "Pantalón jogger para mujer. Prenda versátil y cómoda para el uso diario, pensada para mujeres y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M, L, XL, XXL.",
            images: [
                '1740270-00-A_0_2000.jpg',
                '1740270-00-A_1.jpg',
            ],
            stock: 162,
            price: 100,
            sizes: ['XS','S','M','L','XL','XXL'],
            slug: "pantalon-deportivo-mujer",
            type: 'pantalones',
            tags: ["polera"],
            title: "Pantalón jogger para mujer",
            gender: 'women'
        },
        {
            description: "Polera infantil de manga larga. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '1742694-00-A_1_2000.jpg',
                '1742694-00-A_3.jpg',
            ],
            stock: 10,
            price: 30,
            sizes: ['XS','S','M'],
            slug: "polera-manga-larga-infantil",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera infantil de manga larga",
            gender: 'kid'
        },
        {
            description: "Polera infantil con dibujo. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '8529312-00-A_0_2000.jpg',
                '8529312-00-A_1.jpg',
            ],
            stock: 0,
            price: 25,
            sizes: ['XS','S','M'],
            slug: "polera-infantil-dibujo",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera infantil con dibujo",
            gender: 'kid'
        },
        {
            description: "Polera infantil estampada. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '8529342-00-A_0_2000.jpg',
                '8529342-00-A_1.jpg',
            ],
            stock: 10,
            price: 25,
            sizes: ['XS','S','M'],
            slug: "polera-infantil-estampada",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera infantil estampada",
            gender: 'kid'
        },
        {
            description: "Polera infantil con franjas. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '8529354-00-A_0_2000.jpg',
                '8529354-00-A_1.jpg',
            ],
            stock: 10,
            price: 30,
            sizes: ['XS','S','M'],
            slug: "polera-infantil-franjas",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera infantil con franjas",
            gender: 'kid'
        },
        {
            description: "Polera infantil con logotipo T. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '7652465-00-A_0_2000.jpg',
                '7652465-00-A_1.jpg',
            ],
            stock: 10,
            price: 30,
            sizes: ['XS','S','M'],
            slug: "polera-infantil-logotipo-t",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera infantil con logotipo T",
            gender: 'kid'
        },
        {
            description: "Polera infantil a cuadros. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '100042307_0_2000.jpg',
                '100042307_alt_2000.jpg',
            ],
            stock: 10,
            price: 30,
            sizes: ['XS','S','M'],
            slug: "polera-infantil-cuadros",
            type: 'poleras',
            tags: ["polera"],
            title: "Polera infantil a cuadros",
            gender: 'kid'
        },
        {
            description: "Body Hecho en la Tierra. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S.",
            images: [
                '1473809-00-A_1_2000.jpg',
                '1473809-00-A_alt.jpg',
            ],
            stock: 16,
            price: 25,
            sizes: ['XS','S'],
            slug: "enterizo-hecho-en-la-tierra-infantil",
            type: 'enterizos',
            tags: ["polera"],
            title: "Body Hecho en la Tierra",
            gender: 'kid'
        },
        {
            description: "Body infantil con dibujo. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S.",
            images: [
                '8529387-00-A_0_2000.jpg',
                '8529387-00-A_1.jpg',
            ],
            stock: 0,
            price: 30,
            sizes: ['XS','S'],
            slug: "enterizo-infantil-dibujo",
            type: 'enterizos',
            tags: ["polera"],
            title: "Body infantil con dibujo",
            gender: 'kid'
        },
        {
            description: "Body infantil Casi cero emisiones. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S.",
            images: [
                '1473834-00-A_2_2000.jpg',
                '1473829-00-A_2_2000.jpg',
            ],
            stock: 10,
            price: 30,
            sizes: ['XS','S'],
            slug: "enterizo-infantil-casi-cero-emisiones",
            type: 'enterizos',
            tags: ["polera"],
            title: "Body infantil Casi cero emisiones",
            gender: 'kid'
        },
        {
            description: "Chaqueta bomber infantil. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '1742702-00-A_0_2000.jpg',
                '1742702-00-A_1.jpg',
            ],
            stock: 10,
            price: 65,
            sizes: ['XS','S','M'],
            slug: "chaqueta-bomber-infantil",
            type: 'chaquetas',
            tags: ["polera"],
            title: "Chaqueta bomber infantil",
            gender: 'kid'
        },
        {
            description: "Chaqueta urbana infantil. Prenda versátil y cómoda para el uso diario, pensada para niños y niñas y fácil de combinar en distintas temporadas. Disponible en tallas XS, S, M.",
            images: [
                '1506211-00-A_0_2000.jpg',
                '1506211-00-A_1_2000.jpg',
            ],
            stock: 10,
            price: 30,
            sizes: ['XS','S','M'],
            slug: "chaqueta-urbana-infantil",
            type: 'chaquetas',
            tags: ["polera"],
            title: "Chaqueta urbana infantil",
            gender: 'kid'
        },
    ]
}