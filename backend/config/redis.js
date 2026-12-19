const Redis=require("ioredis")

const redis=new Redis(process.env.REDIS_URL)

redis.on("connect",()=>{
    console.log("Redis Connected Successfully")
})
redis.on("error",(error)=>{
    console.log("Redis Error:",error.message)
})

module.exports=redis