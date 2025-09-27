import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'rooms'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('number').notNullable()
      table.integer('capacity').unsigned().notNullable()
      table.boolean('available').notNullable().defaultTo(true)
      table.integer('teacher_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.timestamps(true)

      table.unique(['teacher_id', 'number'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
