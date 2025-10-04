import express from 'express'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const prisma = new PrismaClient()

const router = express.Router()

const JWT_SECRET = process.env.JWT_SECRET

router.post('/cadastro', async (req, res) => {
    try{
    const user = req.body

    const salt = await bcrypt.genSaltSync(10)
    const hashPassword = await bcrypt.hash(user.password, salt)

    const userDB = await prisma.user.create({
        data: {
            email: user.email,
            name:user.name,
            password: hashPassword,
        },
})

    res.status(201).json(userDB)
    }catch(err){
    res.status(500).json({ message: "Erro no servidor, tente novamente!"})
    }
})

router.post('/login', async (req, res) => {
    try{
        const userInfo = req.body

        const user = await prisma.user.findUnique({where: {email: userInfo.email}})

        if(!user){
            return res.status(404).json({ message: "Erro, usuário não encontrado" })
        }

        const isMatch = await bcrypt.compare(userInfo.password, user.password) //compara a senha sem hash com a senha do banco
        
        if(!isMatch){
            return res.status(400).json({message: "Senha inválida"})
        }

        const token = jwt.sign({ id: user.id}, JWT_SECRET, {expiresIn: '7d'})
        
        res.status(200).json(token)

    }catch(err){
    res.status(500).json({ message: "Erro no servidor, tente novamente!"})  
    }
})

router.delete('/delete', async (req, res) => {
  try {
    await prisma.user.deleteMany({})
    res.json({ message: 'Todos os usuários foram removidos.' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Erro ao limpar usuários.' })
  }
})

export default router

