import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

router.post('/register', '#controllers/auth_controller.register')
router.post('/login', '#controllers/auth_controller.login')
router.post('/verify-token', '#controllers/auth_controller.verifyToken') // Opcional

router
  .group(() => {
    router.get('/students/me', '#controllers/students_controller.me')
    router.put('/students/me', '#controllers/students_controller.update')
    router.delete('/students/me', '#controllers/students_controller.destroy')
    router.get('/students/my-rooms', '#controllers/students_controller.myRooms')

    router.get('/teachers/me', '#controllers/teachers_controller.me')
    router.put('/teachers/me', '#controllers/teachers_controller.update')
    router.delete('/teachers/me', '#controllers/teachers_controller.destroy')

    router.get('/rooms', '#controllers/rooms_controller.index')
    router.post('/rooms', '#controllers/rooms_controller.store')
    router.put('/rooms/:id', '#controllers/rooms_controller.update')
    router.delete('/rooms/:id', '#controllers/rooms_controller.destroy')
    router.get('/rooms/:id', '#controllers/rooms_controller.show')
    router.get('/rooms/:id/students', '#controllers/rooms_controller.listStudents')

    router.post('/rooms/:id/allocate', '#controllers/room_allocations_controller.allocate')
    router.delete(
      '/rooms/:id/students/:studentId',
      '#controllers/room_allocations_controller.remove'
    )
    router.get('/rooms/:id/allocations', '#controllers/room_allocations_controller.listAllocations')
  })
  .use(middleware.jwtAuth())
