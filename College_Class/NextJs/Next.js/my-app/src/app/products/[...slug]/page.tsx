// import { notFound } from "next/navigation"

// type Product = {
//   id: number,
//   name: string,
//   price: number,
//   rating: number,
//   description: string
// }

// type ProductPageProps = {
//   params: Promise<{
//     id: number
//   }>,
//   searchParams: Promise<Product>
// }


// const ProductPage = async ({ params, searchParams }: ProductPageProps) => {
//   const PRODUCT_DATA = [
//     {
//       id: 1,
//       name: "Wireless Mechanical Keyboard",
//       description:
//         "Compact 75% mechanical keyboard with RGB backlighting and hot-swappable switches.",
//       price: 89.99,
//       rating: 4.8,
//     },
//     {
//       id: 2,
//       name: "Noise Cancelling Headphones",
//       description:
//         "Over-ear Bluetooth headphones with active noise cancellation and 40-hour battery life.",
//       price: 149.5,
//       rating: 4.6,
//     },
//     {
//       id: 3,
//       name: "Smart Fitness Watch",
//       description:
//         "Water-resistant smartwatch with heart rate monitoring, GPS, and sleep tracking.",
//       price: 119.0,
//       rating: 4.5,
//     },
//     {
//       id: 4,
//       name: "Portable SSD 1TB",
//       description:
//         "High-speed USB-C external solid-state drive with up to 1050 MB/s transfer speed.",
//       price: 99.99,
//       rating: 4.9,
//     },
//     {
//       id: 5,
//       name: "Ergonomic Office Chair",
//       description:
//         "Adjustable mesh office chair with lumbar support and breathable backrest.",
//       price: 229.99,
//       rating: 4.7,
//     },
//   ];
//   const { id } = await params
//   const searchQueries = await searchParams

//   const searchKeys = Object.keys(searchQueries);
//   const totalKeys = Object.keys(PRODUCT_DATA[0])
//   const product = PRODUCT_DATA.filter(p=> p.id === Number(id))[0]

//   totalKeys.forEach((k) => {
//     if(!searchKeys.includes(k)){
//       delete product[k as keyof typeof product]
//     }

//   })

//   console.log(product)



//   return (
//     <div>
//       <div>
//         Product Detail Page for {id}
//       </div>
//       <div>
//         <div>Name: {product?.name}</div>
//         <div>Description: {product?.description}</div>
//         <div>Rating: {product?.rating}</div>
//         <div>Price: {product?.price}</div>
//       </div>
//     </div>
//   )
// }

// export default ProductPage








// "use client";
// import React, { useEffect, useState } from "react";
// import { useParams } from "next/navigation";
// import { useSearchParams } from "next/navigation";

// const ProductsPage = () => {
// const { id } = useParams();
// console.log(id);

// const searchParams = useSearchParams();
// console.log(searchParams.getAll("category"));

 

// const [products, setProducts] = useState([]);

// useEffect(() => {
// fetch("https://fakestoreapi.com/products")     
// .then((response) => response.json())
// .then((data) => setProducts(data));
// }, []);

// const urlId = Number(id);

// return (
// <div>
// <h1 className="mb-3 text-xl font-bold text-zinc-900 capitalize dark:text-white">Filtered Product Page</h1>
// <div>
// {products.filter((p: any) => p.id === urlId || p.category === searchParams.get("category"))
 
// .map((p: any) => (
// <div key={p.id} className="flex flex-col items-center justify-center bg-zinc-50 font-sans dark:white"> 
// <h2 className=" mb-3 text-xl font-bold text-zinc-900 capitalize dark:text-black" >{p.title}</h2>
// <p className=" mb-3 text-xl font-bold text-zinc-900 capitalize dark:text-black" >{p.description}</p>
// price: <span className=" mb-3 text-xl font-bold text-zinc-900 capitalize dark:text-black" >{p.price}</span>
// <br />
// category: <span className=" mb-3 text-xl font-bold text-zinc-900 capitalize dark:text-black" >{p.category}</span>
// <br />
// image: <img src={p.image} alt={p.title} className="w-32 h-32 mb-3" />
// </div>
// ))}
// </div>
// </div>
// );
// };

// export default ProductsPage;// };

// export default ProductsPage;




// import { notFound } from "next/navigation";

// type ProductPageProps = {
//   params: Promise<{
//     slug: string[];
//   }>;
// };

// export default async function ProductPage({
//   params,
// }: ProductPageProps) {
//   const { slug } = await params;

//   const [
//     category,
//     subCategory,
//     brand,
//     productId,
//     ...unwantedRouted
//   ] = slug;

//   if (unwantedRouted.length > 0) {
//     notFound();
//   }

//   if (category && subCategory && brand && productId) {
//     return (
//       <div>
//         This is product detail page: {productId}
//       </div>
//     );
//   }

//   if (category && subCategory && brand) {
//     return (
//       <div>
//         This is Brand page: {brand}
//       </div>
//     );
//   }

//   if (category && subCategory) {
//     return (
//       <div>
//         This is SubCategory page: {subCategory}
//       </div>
//     );
//   }

//   if (category) {
//     return (
//       <div>
//         This is Category page: {category}
//       </div>
//     );
//   }

//   notFound();
// }




const ProductPage = async ({ params }) => {

    const { slug } = await params

    if (!slug) {

        const response = await fetch(
            "https://dummyjson.com/products?limit=0"
        )

        const data = await response.json()

        return (
            <div className="p-10">

                <h1 className="mb-8 text-2xl"> /Product </h1>

                <input  placeholder="Search bar"className="mb-8 w-80 border p-2"/>

                <div className="grid grid-cols-3 gap-6">

                    {data.products.map((product) => (

                        <a  key={product.id}  href={`/product/${product.id}`}  className="border p-4" >

                            <img src={product.thumbnail} alt={product.title} className="h-40 w-full object-contain"/>
                            

                            <h2 className="mt-3"> {product.title}</h2>
                            

                            <p>${product.price} </p>
                           
                        </a>

                    ))}

                </div>

            </div>
        )
    }

    return (
        <div>
            This is params ProductPage {slug}
        </div>
    )
}

export default ProductPage