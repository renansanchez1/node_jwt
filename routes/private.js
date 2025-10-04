import express from 'express'
import { PrismaClient } from '@prisma/client'

const router = express.Router()
const prisma = new PrismaClient()

router.get('/list', async (req, res) =>{

    try{
        const users = await prisma.user.findMany()

        res.status(202).json(users)
    }catch(err){
        res.status(500).json({message: 'Você não tem acesso a essa página!'})
        console.log(err)
    }
})

export default router
