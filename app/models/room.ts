import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, ManyToMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class Room extends BaseModel {
  @column({ isPrimary: true }) public id!: number
  @column() public number!: string
  @column() public capacity!: number
  @column() public available!: boolean
  @column({ columnName: 'teacher_id' }) public teacherId!: number

  @belongsTo(() => User, { foreignKey: 'teacherId' })
  public teacher!: BelongsTo<typeof User>

  @manyToMany(() => User, {
    pivotTable: 'room_students',
    pivotForeignKey: 'room_id',
    pivotRelatedForeignKey: 'student_id',
  })
  public students!: ManyToMany<typeof User>

  @column.dateTime({ autoCreate: true }) public createdAt!: DateTime
  @column.dateTime({ autoCreate: true, autoUpdate: true }) public updatedAt!: DateTime
}
