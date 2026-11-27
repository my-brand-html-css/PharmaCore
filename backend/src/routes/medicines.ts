
import { Router } from 'express'
import prisma from '../lib/prisma.js'

const router = Router()

// Get all medicines
router.get('/', async (_req, res) => {
  try {
    const medicines = await prisma.medicine.findMany({
      include: {
        stockBatches: {
          include: { branch: true }
        }
      },
      orderBy: { name: 'asc' }
    })

    res.json(medicines)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Failed to fetch medicines' })
  }
})

// Register a medicine and its first stock batch
router.post('/', async (req, res) => {
  try {
    const {
      name, genericName, category, strength, dosageForm,
      manufacturer, sellingPrice, reorderLevel,
      batchNumber, quantity, unitCost, expiryDate, branchId
    } = req.body

    if (!name || !batchNumber || !expiryDate || !branchId) {
      return res.status(400).json({
        message: 'Name, batch number, expiry date and branch are required'
      })
    }

    const branch = await prisma.branch.findUnique({
      where: { id: branchId }
    })

    if (!branch) {
      return res.status(404).json({ message: 'Branch not found' })
    }

    const medicine = await prisma.medicine.create({
      data: {
        name,
        genericName,
        category,
        strength,
        dosageForm,
        manufacturer,
        sellingPrice: Number(sellingPrice) || 0,
        reorderLevel: Number(reorderLevel) || 10,
        stockBatches: {
          create: {
            batchNumber,
            quantity: Number(quantity) || 0,
            unitCost: Number(unitCost) || 0,
            expiryDate: new Date(expiryDate),
            branch: { connect: { id: branchId } }
          }
        }
      },
      include: { stockBatches: true }
    })

    res.status(201).json({
      message: 'Medicine registered successfully',
      medicine
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Failed to register medicine' })
  }
})

// Receive a new stock batch for an existing medicine
router.post('/:id/stock', async (req, res) => {
  try {
    const { id } = req.params
    const { batchNumber, quantity, unitCost, expiryDate, branchId } = req.body

    if (!batchNumber || !quantity || !expiryDate || !branchId) {
      return res.status(400).json({
        message: 'Batch number, quantity, expiry date and branch are required'
      })
    }

    const medicine = await prisma.medicine.findUnique({
      where: { id }
    })

    if (!medicine) {
      return res.status(404).json({ message: 'Medicine not found' })
    }

    const branch = await prisma.branch.findUnique({
      where: { id: branchId }
    })

    if (!branch) {
      return res.status(404).json({ message: 'Branch not found' })
    }

    const stockBatch = await prisma.stockBatch.create({
      data: {
        batchNumber,
        quantity: Number(quantity),
        unitCost: Number(unitCost) || 0,
        expiryDate: new Date(expiryDate),
        medicine: { connect: { id } },
        branch: { connect: { id: branchId } }
      }
    })

    res.status(201).json({
      message: 'Stock received successfully',
      stockBatch
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Failed to receive stock' })
  }
})
// Transfer stock between pharmacy branches
router.post('/transfer', async (req, res) => {
  try {
    const {
      medicineId,
      sourceBranchId,
      destinationBranchId,
      quantity
    } = req.body

    const transferQuantity = Number(quantity)

    if (
      !medicineId ||
      !sourceBranchId ||
      !destinationBranchId ||
      !Number.isInteger(transferQuantity) ||
      transferQuantity <= 0
    ) {
      return res.status(400).json({
        message: 'Please provide valid medicine, branches and quantity'
      })
    }

    if (sourceBranchId === destinationBranchId) {
      return res.status(400).json({
        message: 'Source and destination branches must be different'
      })
    }

    const medicine = await prisma.medicine.findUnique({
      where: { id: medicineId }
    })

    if (!medicine) {
      return res.status(404).json({
        message: 'Medicine not found'
      })
    }

    const result = await prisma.$transaction(async (tx) => {
      const batches = await tx.stockBatch.findMany({
        where: {
          medicineId,
          branchId: sourceBranchId,
          quantity: { gt: 0 }
        },
        orderBy: { expiryDate: 'asc' }
      })

      const availableStock = batches.reduce(
        (total, batch) => total + batch.quantity,
        0
      )

      if (availableStock < transferQuantity) {
        return { error: 'Insufficient stock in source branch' }
      }

      let remaining = transferQuantity

      for (const batch of batches) {
        if (remaining <= 0) break

        const amount = Math.min(batch.quantity, remaining)

        await tx.stockBatch.update({
          where: { id: batch.id },
          data: { quantity: { decrement: amount } }
        })

        await tx.stockBatch.upsert({
          where: {
            medicineId_branchId_batchNumber: {
              medicineId,
              branchId: destinationBranchId,
              batchNumber: batch.batchNumber
            }
          },
          update: {
            quantity: { increment: amount }
          },
          create: {
            medicineId,
            branchId: destinationBranchId,
            batchNumber: batch.batchNumber,
            quantity: amount,
            unitCost: batch.unitCost,
            expiryDate: batch.expiryDate
          }
        })

        remaining -= amount
      }

      return { success: true }
    })

    if ('error' in result) {
      return res.status(400).json({ message: result.error })
    }

    res.json({
      message: 'Stock transferred successfully'
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Failed to transfer stock'
    })
  }
})
export default router
