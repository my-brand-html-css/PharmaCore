
import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../lib/prisma.js'

const router = Router()

// Create the first System Administrator
router.post('/setup-admin', async (req, res) => {
  try {
    const setupKey = req.headers['x-admin-setup-key']
    const expectedKey = process.env.ADMIN_SETUP_KEY

    if (!expectedKey || setupKey !== expectedKey) {
      return res.status(403).json({
        message: 'Invalid administrator setup key'
      })
    }

    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'SYSTEM_ADMINISTRATOR' }
    })

    if (existingAdmin) {
      return res.status(403).json({
        message: 'Administrator account already exists'
      })
    }

    const { fullName, email, password } = req.body

    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: 'Full name, email and password are required'
      })
    }

    if (typeof password !== 'string' || password.length < 12) {
      return res.status(400).json({
        message: 'Password must contain at least 12 characters'
      })
    }

    const normalizedEmail = String(email).trim().toLowerCase()

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'This email is already registered'
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const admin = await prisma.user.create({
      data: {
        fullName: String(fullName).trim(),
        email: normalizedEmail,
        passwordHash,
        role: 'SYSTEM_ADMINISTRATOR',
        status: 'ACTIVE',
        branchId: null
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        status: true
      }
    })

    res.status(201).json({
      message: 'System Administrator created successfully',
      user: admin
    })
  } catch (error) {
    console.error('Administrator setup failed:', error)
    res.status(500).json({
      message: 'Failed to create administrator'
    })
  }
})

// Staff login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      })
    }

    const user = await prisma.user.findUnique({
      where: {
        email: String(email).trim().toLowerCase()
      }
    })

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash
    )

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const secret = process.env.JWT_SECRET

    if (!secret) {
      throw new Error('JWT_SECRET is not configured')
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        branchId: user.branchId
      },
      secret,
      { expiresIn: '8h' }
    )

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        branchId: user.branchId
      }
    })
  } catch (error) {
    console.error('Login failed:', error)
    res.status(500).json({
      message: 'Login failed'
    })
  }
})

export default router
