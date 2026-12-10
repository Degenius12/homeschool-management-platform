import { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { studentSchema } from '@/lib/validations'
import { authOptions } from './auth/[...nextauth]'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const userId = session.user.id

  switch (req.method) {
    case 'GET':
      try {
        const students = await prisma.student.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' }
        })
        res.status(200).json(students)
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch students' })
      }
      break

    case 'POST':
      try {
        const validatedData = studentSchema.parse(req.body)
        const student = await prisma.student.create({
          data: {
            ...validatedData,
            userId
          }
        })
        res.status(201).json(student)
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message })
        } else {
          res.status(500).json({ error: 'Failed to create student' })
        }
      }
      break
    case 'PUT':
      try {
        const { id, ...updateData } = req.body
        const validatedData = studentSchema.partial().parse(updateData)
        
        // Verify student belongs to user
        const existingStudent = await prisma.student.findFirst({
          where: { id, userId }
        })
        
        if (!existingStudent) {
          return res.status(404).json({ error: 'Student not found' })
        }

        const student = await prisma.student.update({
          where: { id },
          data: validatedData
        })
        res.status(200).json(student)
      } catch (error) {
        if (error instanceof Error) {
          res.status(400).json({ error: error.message })
        } else {
          res.status(500).json({ error: 'Failed to update student' })
        }
      }
      break

    case 'DELETE':
      try {
        const { id } = req.body
        
        // Verify student belongs to user
        const existingStudent = await prisma.student.findFirst({
          where: { id, userId }
        })
        
        if (!existingStudent) {
          return res.status(404).json({ error: 'Student not found' })
        }

        await prisma.student.delete({
          where: { id }
        })
        res.status(200).json({ message: 'Student deleted successfully' })
      } catch (error) {
        res.status(500).json({ error: 'Failed to delete student' })
      }
      break

    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
  }
}