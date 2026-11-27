
import { Router } from 'express'
import prisma from '../lib/prisma.js'

const router = Router()

// Get all branches

 // Create the initial pharmacy branches
router.post('/setup', async (_req, res) => {
  try {
    const branchNames = [
      'Head Office',
      'Pharmacy Branch 1',
      'Pharmacy Branch 2'
    ]

    const branches = await prisma.$transaction(
      branchNames.map((name) =>
        prisma.branch.upsert({
          where: { name },
          update: {},
          create: { name }
        })
      )
    )

    res.status(201).json({
      message: 'Pharmacy branches created successfully',
      branches
    })
  } catch (error) {
    console.error('Branch setup failed:', error)
    res.status(500).json({
      message: 'Failed to create pharmacy branches'
    })
  }
})

router.get('/', async (_req, res) => {
  try {
    const branches = await prisma.branch.findMany({
      include: {
        _count: {
          select: {
            users: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    res.json(branches)
  } catch (error) {
    console.error('Error retrieving branches:', error)
    res.status(500).json({
      message: 'Failed to retrieve branches'
    })
  }
})

export default router
