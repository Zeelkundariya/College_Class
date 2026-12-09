// "use client"

// import React, { useEffect, useState } from "react"
// import { useSearchParams } from "next/navigation"

// const productsPage = () => {


//     const ProductsPage = ()=> {
//         const searchParams = useSearchParams()

//         console.log(searchParams.get("id"))
//     }
//     // const [products, setProducts] = useState<any[]>([])

//     // useEffect(() => {

//     //     async function fetchData() {
//     //         const response = await fetch("https://fakestoreapi.com/products")
//     //         const data = await response.json()
//     //         setProducts(data)
//     //     }

//     //     fetchData()

//     // }, [])

//     return (
//         <div>
//             <h1>ProductsPage</h1>

//             <div>
//                 {products.map((p) => (
//                     <div key={p.id}>
//                         {p.title}
//                     </div>
//                 ))}
//             </div>
//         </div>
//     )
// }

// export default productsPage




import Link from "next/link";

export default function Home() {
  return (
    <>
      <nav>
        <h2>Logo</h2>

        <div>
          <Link href="/">Home</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>
      </nav>

      <h1>Home Page</h1>
    </>
  );
}