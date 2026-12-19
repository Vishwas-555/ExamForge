const redis=require("../config/redis")

const rateLimit=async(req,res,next)=>{
    try{
        const key=`rateLimit:${req.ip}`

        const script=`
            local count=redis.call("INCR",KEYS[1])
            if count==1 then
                redis.call("EXPIRE",KEYS[1],900)
            end
            local ttl=redis.call("TTL",KEYS[1])
            return {count,ttl}
        `

        const result=await redis.eval(script,1,key)
        const count=result[0]
        const ttl=result[1]

        if(count>100){
            return res.status(429).json({
                success:false,
                message:"Too many requests. Please try again later.",
                retryAfter:ttl
            })
        }

        next()

    }catch(error){
        console.error("Rate Limit Error:",error.message)
        return res.status(500).json({
            success:false,
            message:"Unable to process request"
        })
    }
}

module.exports=rateLimit