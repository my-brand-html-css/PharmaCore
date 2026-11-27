
import { Router } from 'express'
import prisma from '../lib/prisma.js'

const router = Router()

// Get all staff members
router.get('/', async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        status: true,
        branchId: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    res.json(users)
  } catch (error) {
    console.error('Error retrieving users:', error)
    res.status(500).json({ message: 'Failed to retrieve staff members' })
  }
})

export default router
