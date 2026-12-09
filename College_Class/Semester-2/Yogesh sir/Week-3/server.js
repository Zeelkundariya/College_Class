app.get("/products.pagination",async(req,res)=>{
    try{

        const page = parseInt(req.query.page) ||1
        const page = parseInt(req.query.limit) ||10

        const skip =page(page-1)*limit;
        const product = await Product.find
    }
})