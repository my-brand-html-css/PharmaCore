
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import prisma from './lib/prisma.js'
import usersRouter from './routes/users.js'
import branchesRouter from './routes/branches.js'
import medicinesRouter from './routes/medicines.js'


dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// Welcome route
app.get('/', (_req, res) => {
  res.json({
    message: 'Welcome to PharmaCore API',
    status: 'Running successfully'
  })
})

// Health check with database connection
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$connect()

    res.json({
      status: 'OK',
      application: 'PharmaCore',
      database: 'Connected successfully'
    })
  } catch (error) {
    console.error('Database connection failed:', error)

    res.status(500).json({
      status: 'ERROR',
      application: 'PharmaCore',
      database: 'Connection failed'
    })
  }
})

// User management API
app.use('/api/users', usersRouter)
app.use('/api/branches', branchesRouter)
app.use('/api/medicines', medicinesRouter)


// Start server
app.listen(PORT, () => {
  console.log(`PharmaCore API running at http://localhost:${PORT}`)
})
