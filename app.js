//external imports
const { default: mongoose } = require('mongoose');
const express = require('express')
const app = express()
const session = require('express-session')
const path = require('path')
const multer = require('multer')
const mongoDBSession = require('connect-mongodb-session')(session)
const URL = 'mongodb+srv://AryanBahira:AryanB%402006@development.xhsyrwr.mongodb.net/airbnb?appName=development'

//internal imports
const storeRouter = require('./routes/storeRouter')
const {hostRouter} = require('./routes/hostRouter')
const authRouter = require('./routes/authRouter')
const rootDir =  require('./utils/pathUtil')
const {error} = require('./controllers/errorController')

//ejs template setup
app.set('view engine', 'ejs')
app.set('views', 'views')   

//session storage
const store = new mongoDBSession({
    uri: URL,
    collection: 'sessions'
})

const randomString = (lenght) =>{
    const characters = 'abcdefghijklmnopqrstuvwxyz';
    let result = '';
    for(let i = 0; i < lenght; i++){
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}

// multer

const storage = multer.diskStorage({
    destination: (req,file,cb) => {
        cb(null, 'uploads/')
    },
    filename: (req,file,cb) => {
        cb(null, randomString(10) + '-'+ file.originalname)
    }
})

const fileFilter = (req,file,cb) =>{
    if(file.mimetype === 'image/jpeg' || file.mimetype === 'image/png' || file.mimetype === 'image/jpg'){
        cb(null, true)
    }else{
        cb(null, false)
    }
}

const multerOptions = {
    storage,
    fileFilter
}

app.use(multer(multerOptions).single('photo'))
//public folder setup
app.use(express.static(path.join(rootDir,'public')));
app.use('/uploads', express.static(path.join(rootDir,'uploads')))
app.use('/host/uploads', express.static(path.join(rootDir,'uploads')))
app.use('/home-details/uploads', express.static(path.join(rootDir,'uploads')))
app.use('/booking/uploads', express.static(path.join(rootDir,'uploads')))
app.use('/bookings/uploads', express.static(path.join(rootDir,'uploads')))

//body parser 
app.use(express.urlencoded())




//session setup
app.use(session({
    secret: 'my secret key',
    resave: false,
    saveUninitialized: true,
    store: store
}))


//cookie session setup
app.use((req,res,next) =>{
    req.isLoggedIn = req.session.isLoggedIn
    next()
})


//route setup
app.use("/auth", authRouter)
app.use(storeRouter)
app.use("/host", (req,res,next) =>{
    if(req.isLoggedIn && req.session.user.userType === 'host'){
        next()
    }else{
        res.redirect('/auth/login')
    }
})
app.use("/host", hostRouter)

app.use(error)


//database connection and server setup
const PORT = 3002


mongoose.connect(URL).then(() => {
    console.log('connected to database')
    app.listen( PORT ,() => {
        console.log(`server running on address http://localhost:${PORT}`)
    })
}).catch((err) => {
    console.log('Server connection issue', err)
})