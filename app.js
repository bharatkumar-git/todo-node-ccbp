const express = require('express')
const app = express()
app.use(express.json())
module.exports = app

const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const {format} = require('date-fns')
const path = require('path')

const dbPath = path.join(__dirname, 'todoApplication.db')
let conObj
const getConnectionObject = async () => {
  try {
    conObj = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('server started')
    })
  } catch (error) {
    console.log(`Error - ${error.message}`)
    process.exit(1)
  }
}
getConnectionObject()

const checkIfStatusValid = (request, response, next) => {
  const {status} = request.query
  if (status !== undefined) {
    if (status === 'TO DO' || status === 'IN PROGRESS' || status === 'DONE') {
      next()
    } else {
      response.status(400)
      response.send('Invalid Todo Status')
    }
  } else {
    next()
  }
}
const checkIfPriorityValid = (request, response, next) => {
  const {priority} = request.query
  if (priority !== undefined) {
    if (priority === 'HIGH' || priority === 'MEDIUM' || priority === 'LOW') {
      next()
    } else {
      response.status(400)
      response.send('Invalid Todo Priority')
    }
  } else {
    next()
  }
}
const checkIfCategoryValid = (request, response, next) => {
  const {category} = request.query
  if (category !== undefined) {
    if (category === 'WORK' || category === 'HOME' || category === 'LEARNING') {
      next()
    } else {
      response.status(400)
      response.send('Invalid Todo Category')
    }
  } else {
    next()
  }
}
const checkIfDateIsValid = (request, response, next) => {
  const {date} = request.query
  if (date !== undefined) {
    const {isValid} = require('date-fns')
    const result = isValid(new Date(date))
    if (result === true) {
      const newDate = format(new Date(date), 'yyyy-MM-dd')
      request.query.date = newDate
      next()
    } else {
      response.status(400)
      response.send('Invalid Due Date')
    }
  } else {
    next()
  }
}
//body
const checkIfBodyStatusValid = (request, response, next) => {
  const {status} = request.body
  if (status !== undefined) {
    if (status === 'TO DO' || status === 'IN PROGRESS' || status === 'DONE') {
      next()
    } else {
      response.status(400)
      response.send('Invalid Todo Status')
    }
  } else {
    next()
  }
}
const checkIfBodyPriorityValid = (request, response, next) => {
  const {priority} = request.body
  if (priority !== undefined) {
    if (priority === 'HIGH' || priority === 'MEDIUM' || priority === 'LOW') {
      next()
    } else {
      response.status(400)
      response.send('Invalid Todo Priority')
    }
  } else {
    next()
  }
}
const checkIfBodyCategoryValid = (request, response, next) => {
  const {category} = request.body
  if (category !== undefined) {
    if (category === 'WORK' || category === 'HOME' || category === 'LEARNING') {
      next()
    } else {
      response.status(400)
      response.send('Invalid Todo Category')
    }
  } else {
    next()
  }
}
const checkIfBodyDateIsValid = (request, response, next) => {
  const {dueDate} = request.body
  if (dueDate !== undefined) {
    const {isValid} = require('date-fns')
    const result = isValid(new Date(dueDate))
    if (result === true) {
      const newDate = format(new Date(dueDate), 'yyyy-MM-dd')
      request.body.dueDate = newDate
      next()
    } else {
      response.status(400)
      response.send('Invalid Due Date')
    }
  } else {
    next()
  }
}

//API1
app.get(
  '/todos/',
  checkIfStatusValid,
  checkIfPriorityValid,
  checkIfCategoryValid,
  async (request, response) => {
    // console.log(request)
    const {status, priority, search_q, category} = request.query
    let query
    if (category !== undefined && priority !== undefined) {
      query = `select id, todo, priority, status, category, due_date as dueDate 
        from todo where category='${category}' and priority='${priority}'`
    } else if (category !== undefined && status !== undefined) {
      query = `select id, todo, priority, status, category, due_date as dueDate 
        from todo where category='${category}' and status='${status}'`
    } else if (priority !== undefined && status !== undefined) {
      query = `select id, todo, priority, status, category, due_date as dueDate 
        from todo where priority='${priority}' and status='${status}'`
    } else if (status !== undefined) {
      query = `select id, todo, priority, status, category, due_date as dueDate 
        from todo where status='${status}'`
    } else if (priority !== undefined) {
      query = `select id, todo, priority, status, category, due_date as dueDate 
        from todo where priority='${priority}'`
    } else if (search_q !== undefined) {
      query = `select id, todo, priority, status, category, due_date as dueDate 
        from todo where todo like '%${search_q}%'`
    } else if (category !== undefined) {
      query = `select id, todo, priority, status, category, due_date as dueDate 
        from todo where category='${category}'`
    } else {
      query = `select id, todo, priority, status, category, due_date as dueDate 
        from todo`
    }
    const result = await conObj.all(query)
    response.send(result)
  },
)

//API2
app.get('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const query = `select id, todo, priority, status, category, due_date as dueDate 
    from todo where id=${todoId}`
  const result = await conObj.get(query)
  // console.log(result)
  if (result !== undefined) {
    response.send(result)
  } else {
    response.send('Item not Available')
  }
})

//API3
app.get('/agenda/', checkIfDateIsValid, async (request, response) => {
  const {date} = request.query
  const query = `select id, todo, priority, status, category, due_date as dueDate 
    from todo where due_date='${date}'`
  const result = await conObj.all(query)
  response.send(result)
})

//API4
app.post(
  '/todos/',
  checkIfBodyStatusValid,
  checkIfBodyPriorityValid,
  checkIfBodyCategoryValid,
  checkIfBodyDateIsValid,
  async (request, response) => {
    const {id, todo, priority, status, category, dueDate} = request.body
    const query = `insert into todo (id, todo, priority, status, category, due_date)
    values (${id}, '${todo}', '${priority}', '${status}', '${category}', '${dueDate}')`
    await conObj.run(query)
    response.send('Todo Successfully Added')
  },
)

//API5
app.put(
  '/todos/:todoId/',
  checkIfBodyStatusValid,
  checkIfBodyPriorityValid,
  checkIfBodyCategoryValid,
  checkIfBodyDateIsValid,
  async (request, response) => {
    const {status, priority, todo, category, dueDate} = request.body
    const {todoId} = request.params
    if (status !== undefined) {
      const query = `update todo set status='${status}' where id=${todoId}`
      await conObj.run(query)
      response.send('Status Updated')
    } else if (priority !== undefined) {
      const query = `update todo set priority='${priority}' where id=${todoId}`
      await conObj.run(query)
      response.send('Priority Updated')
    } else if (todo !== undefined) {
      const query = `update todo set todo='${todo}' where id=${todoId}`
      await conObj.run(query)
      response.send('Todo Updated')
    } else if (category !== undefined) {
      const query = `update todo set category='${category}' where id=${todoId}`
      await conObj.run(query)
      response.send('Category Updated')
    } else if (dueDate !== undefined) {
      const query = `update todo set due_date='${dueDate}' where id=${todoId}`
      await conObj.run(query)
      response.send('Due Date Updated')
    }
  },
)

//API6
app.delete('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const query = `delete from todo where id=${todoId}`
  await conObj.run(query)
  response.send('Todo Deleted')
})
