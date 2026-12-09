// import { useRouter } from 'next/router'
// import React from 'react'
// import { GetServerSideProps } from 'next'


// export const getServerSideProps : GetServerSideProps = async({
//     query
// }) => {
//     return {
//         props:{
//             name: query?.name || null,
//             brand : query?.brand || null,
//             age: query?.age || null,
//         }
//     }
// }

// interface AboutPageProps{
//     name : string | null,
//     brand : string[] | null,
//     age : number | null,
// }

// const AboutPage = ({
//     name,brand,age
// } : AboutPageProps) => {

//     // const router = useRouter()
//     // const {name,age} = router.query;


//   return (
//     <div>AboutPage
//         <div>
//             <h1>{name}</h1>
//             <h1>{age}</h1>
//             <h1>{brand}</h1>
//         </div>
//     </div>

//   )
// }

// export default AboutPage


import { GetServerSideProps } from "next";

type Props = {
  name: string;
  age: string;
};

export const getServerSideProps: GetServerSideProps<Props> = async (
  context
) => {
  const { query } = context;

  console.log(query);

  return {
    props: {
      name: query.name?.toString() || "",
      age: query.age?.toString() || "",
    },
  };
};

const AboutPage = ({ name, age }: Props) => {
  return (
    <div>
      <h1>About Page</h1>

      <div>
        Name: {name}
        <br />
        Age: {age}
      </div>
    </div>
  );
};

export default AboutPage;