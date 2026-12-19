const redis=require("../config/redis")

const getCachedExams=async(key)=>{
    try{
        const cachedData=await redis.get(key)
        if(!cachedData){
            return null
        }
        return JSON.parse(cachedData)
    }catch(error){
        console.log("Redis Cache Read Error:",error.message)
        return null
    }
}

const cacheAvailableExams=async(key,data)=>{
    try{
        await redis.set(key,JSON.stringify(data),"EX",60)
    }catch(error){
        console.log("Redis Cache Write Error:",error.message)
    }
}

const clearAvailableExamCache=async()=>{
    try{
        let cursor="0"
        do{
            const result=await redis.scan(
                cursor,
                "MATCH",
                "availableExams:*",
                "COUNT",
                100
            )

            cursor=result[0]
            const keys=result[1]
            if(keys.length>0){
                await redis.del(...keys)
            }
        }while(cursor!=="0")
    }catch(error){
        console.log("Redis Cache Clear Error:",error.message)
    }
}

module.exports={getCachedExams,cacheAvailableExams,clearAvailableExamCache}