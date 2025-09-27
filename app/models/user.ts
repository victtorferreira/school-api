import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { BaseModel, column, hasMany, manyToMany } from '@adonisjs/lucid/orm'
import type { HasMany, ManyToMany } from '@adonisjs/lucid/types/relations'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'

import Room from '#models/room'

const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class User extends compose(BaseModel, AuthFinder) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare name: string

  @column()
  declare email: string

  @column()
  declare registration: string

  @column.date()
  declare birth_date: DateTime

  @column()
  declare role: 'student' | 'teacher'

  @column({ serializeAs: null })
  declare password: string

  @hasMany(() => Room, { foreignKey: 'teacherId' })
  declare rooms: HasMany<typeof Room>

  @manyToMany(() => Room, {
    pivotTable: 'room_students',
    pivotForeignKey: 'student_id',
    pivotRelatedForeignKey: 'room_id',
  })
  declare studentRooms: ManyToMany<typeof Room>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
