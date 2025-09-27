import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('name').nullable()
      table.string('email').notNullable().unique()
      table.string('registration').notNullable().unique()
      table.date('birth_date').notNullable()
      table.enum('role', ['student', 'teacher']).notNullable()
      table.string('password').notNullable()
      table.timestamps(true)
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
