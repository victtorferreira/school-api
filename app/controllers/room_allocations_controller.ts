import type { HttpContext } from '@adonisjs/core/http'
import Room from '#models/room'
import User from '#models/user'

export default class RoomAllocationController {
  public async allocate({ authenticatedUser, request, response, params }: HttpContext) {
    try {
      const teacher = authenticatedUser as User

      if (!teacher || teacher.role !== 'teacher') {
        return response.forbidden({ error: 'Acesso permitido apenas para professores' })
      }

      const { studentId } = request.only(['studentId'])
      const roomId = params.id

      if (!studentId) {
        return response.badRequest({ error: 'ID do aluno é obrigatório' })
      }

      const room = await Room.query()
        .where('id', roomId)
        .where('teacher_id', teacher.id)
        .preload('students')
        .first()

      if (!room) {
        return response.notFound({
          error: 'Sala não encontrada ou você não tem permissão para alocá-la',
        })
      }

      const student = await User.query().where('id', studentId).where('role', 'student').first()

      if (!student) {
        return response.notFound({ error: 'Aluno não encontrado' })
      }

      const isAlreadyAllocated = room.students.some((s) => s.id === Number.parseInt(studentId))
      if (isAlreadyAllocated) {
        return response.conflict({
          error: 'Este aluno já está alocado nesta sala',
        })
      }

      if (room.students.length >= room.capacity) {
        return response.conflict({
          error: `Sala já atingiu sua capacidade máxima de ${room.capacity} alunos`,
        })
      }

      if (!room.available) {
        return response.badRequest({
          error: 'Esta sala não está disponível para novas alocações',
        })
      }

      await room.related('students').attach([studentId])

      await room.load('students')

      return response.ok({
        message: 'Aluno alocado com sucesso',
        room: {
          id: room.id,
          number: room.number,
          capacity: room.capacity,
          studentsCount: room.students.length,
          availableSpots: room.capacity - room.students.length,
        },
        allocatedStudent: {
          id: student.id,
          name: student.name,
          email: student.email,
          registration: student.registration,
        },
      })
    } catch (error) {
      console.error('Erro ao alocar aluno:', error)
      return response.badRequest({ error: 'Erro ao alocar aluno na sala' })
    }
  }

  public async remove({ authenticatedUser, response, params }: HttpContext) {
    try {
      const teacher = authenticatedUser as User

      if (!teacher || teacher.role !== 'teacher') {
        return response.forbidden({ error: 'Acesso permitido apenas para professores' })
      }

      const roomId = params.id
      const studentId = params.studentId

      const room = await Room.query()
        .where('id', roomId)
        .where('teacher_id', teacher.id)
        .preload('students')
        .first()

      if (!room) {
        return response.notFound({
          error: 'Sala não encontrada ou você não tem permissão',
        })
      }

      const isAllocated = room.students.some((s) => s.id === Number.parseInt(studentId))
      if (!isAllocated) {
        return response.notFound({
          error: 'Este aluno não está alocado nesta sala',
        })
      }

      const student = await User.find(studentId)

      await room.related('students').detach([studentId])

      return response.ok({
        message: 'Aluno removido da sala com sucesso',
        room: {
          id: room.id,
          number: room.number,
          studentsCount: room.students.length - 1,
          availableSpots: room.capacity - (room.students.length - 1),
        },
        removedStudent: {
          id: student?.id,
          name: student?.name,
          registration: student?.registration,
        },
      })
    } catch (error) {
      console.error('Erro ao remover aluno:', error)
      return response.badRequest({ error: 'Erro ao remover aluno da sala' })
    }
  }

  public async listAllocations({ authenticatedUser, response, params }: HttpContext) {
    try {
      const teacher = authenticatedUser as User

      if (!teacher || teacher.role !== 'teacher') {
        return response.forbidden({ error: 'Acesso permitido apenas para professores' })
      }

      const roomId = params.id

      const room = await Room.query()
        .where('id', roomId)
        .where('teacher_id', teacher.id)
        .preload('students')
        .first()

      if (!room) {
        return response.notFound({ error: 'Sala não encontrada' })
      }

      return response.ok({
        room: {
          id: room.id,
          number: room.number,
          capacity: room.capacity,
          available: room.available,
          studentsCount: room.students.length,
        },
        students: room.students.map((student) => ({
          id: student.id,
          name: student.name,
          email: student.email,
          registration: student.registration,
        })),
      })
    } catch (error) {
      console.error('Erro ao listar alocações:', error)
      return response.badRequest({ error: 'Erro ao listar alocações' })
    }
  }
}
