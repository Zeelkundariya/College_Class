type Product = {
    id : number,
    name: string,
    price: number,
    rating: number
}

type Student = {
    id: number,
    name: string,
    email: string,
    rollNumber: number,
    course: string
}

type student= {
[k in keyof Student]?: Student[k];
}